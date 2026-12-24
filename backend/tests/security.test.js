/**
 * Security regression tests. They need a disposable PostgreSQL database:
 *   DATABASE_NAME=lms_test npm test
 * The database is wiped on every run.
 */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

require('dotenv').config();
if (!process.env.DATABASE_NAME?.endsWith('_test')) {
  throw new Error('Refusing to run: DATABASE_NAME must end in "_test" (tables are dropped)');
}
process.env.JWT_SECRET ||= 'test-secret';

const bcrypt = require('bcryptjs');
const app = require('../app');
const M = require('../models');
const seedRoles = require('../seeders/seedRoles');

let server, base, admin, creator, otherCreator, manager, learner, teammate, outsider;
let draft, published, quiz, material, videoDir;

async function call(method, url, user, body) {
  const res = await fetch(base + url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(user && { Authorization: `Bearer ${user.token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = null; }
  return { status: res.status, json, text };
}

async function makeUser(name, roleName, extra = {}) {
  const role = await M.Role.findOne({ where: { name: roleName } });
  const user = await M.User.create({
    email: `${name}@example.com`,
    password: await bcrypt.hash('Passw0rd!', 4),
    firstName: name,
    lastName: 'Test',
    isEmailVerified: true,
    activeRoleId: role.id,
    ...extra,
  });
  await M.UserRole.create({ userId: user.id, roleId: role.id });
  const res = await call('POST', '/auth/login', null, { email: user.email, password: 'Passw0rd!' });
  return { id: user.id, token: res.json.token, login: res.json };
}

before(async () => {
  await M.sequelize.sync({ force: true });
  await seedRoles();
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;

  admin = await makeUser('admin', 'super_admin');
  creator = await makeUser('creator', 'content_creator');
  otherCreator = await makeUser('other-creator', 'content_creator');
  manager = await makeUser('manager', 'department_manager');
  const team = await M.Department.create({ name: 'Team', managerId: manager.id });
  learner = await makeUser('learner', 'learner');
  teammate = await makeUser('teammate', 'learner', { departmentId: team.id });
  outsider = await makeUser('outsider', 'learner');

  const course = (title, status) => M.Course.create({ title, status, createdBy: creator.id });
  draft = await course('Draft', 'draft');
  published = await course('Published', 'published');
  quiz = await M.Quiz.create({ courseId: published.id, title: 'Quiz' });
  await M.Question.create({ quizId: quiz.id, questionText: '?', options: ['a', 'b'], correctAnswer: 'a' });
  material = await M.CourseMaterial.create({ courseId: published.id, title: 'Video', type: 'video' });
  videoDir = path.join(__dirname, '../uploads/courses', published.id);
  const hls = path.join(videoDir, 'materials', material.id, 'hls');
  fs.mkdirSync(hls, { recursive: true });
  fs.writeFileSync(path.join(hls, 'master0.ts'), 'segment');
});

after(async () => {
  server.close();
  fs.rmSync(videoDir, { recursive: true, force: true });
  await M.sequelize.close();
});

test('S1: segment route serves segments and rejects path traversal', async () => {
  assert.equal((await call('GET', `/stream/${material.id}/master0.ts`, learner)).status, 200);
  for (const name of ['../../../../../../package.json', '../master.m3u8', '/etc/passwd']) {
    const res = await call('GET', `/stream/${material.id}/${encodeURIComponent(name)}`, learner);
    assert.equal(res.status, 404, name);
  }
});

test('S2: responses never include password or OTP fields', async () => {
  const roles = await call('GET', '/roles/users', admin);
  assert.equal(roles.status, 200);
  for (const body of [JSON.stringify(learner.login), roles.text]) {
    assert.doesNotMatch(body, /"(password|otpHash|otpExpires)"/);
  }
});

test('S3: only admins can read or change settings', async () => {
  assert.equal((await call('GET', '/settings', learner)).status, 403);
  assert.equal((await call('PUT', '/settings', learner, { general: {} })).status, 403);
  assert.equal((await call('PUT', '/settings', admin, { general: {} })).status, 200);
});

test('S4: anyone can submit an enquiry, only admins can read them', async () => {
  const created = await call('POST', '/enquiries', null, {
    firstName: 'A', lastName: 'B', email: 'a@b.com', phone: '1', subject: 's', message: 'm',
  });
  assert.equal(created.status, 201);
  const { id } = created.json.data;
  assert.equal((await call('GET', '/enquiries')).status, 401);
  assert.equal((await call('GET', `/enquiries/${id}`, learner)).status, 403);
  assert.equal((await call('PATCH', `/enquiries/${id}/status`, null, { status: 'closed' })).status, 401);
  assert.equal((await call('GET', '/enquiries', admin)).status, 200);
});

test('S5: enrolment is limited to self, own team, or admins', async () => {
  const enrol = (actor, body) => call('POST', '/enrollments', actor, body);
  const courseId = published.id;
  assert.equal((await enrol(learner, { userId: outsider.id, courseId })).status, 403);
  assert.equal((await enrol(learner, { courseId: draft.id })).status, 404);
  const own = await enrol(learner, { courseId, dueDate: '2030-01-01' });
  assert.equal(own.status, 201);
  assert.equal(own.json.data.dueDate ?? null, null);
  assert.equal((await enrol(manager, { userId: outsider.id, courseId })).status, 403);
  assert.equal((await enrol(manager, { userId: teammate.id, courseId })).status, 201);
  assert.equal((await enrol(admin, { userId: outsider.id, courseId })).status, 201);
});

test('S5: notifications are limited to own team, or admins', async () => {
  const send = (actor, ...ids) => call('POST', '/notifications/send', actor, { userIds: ids, message: 'hi' });
  assert.equal((await send(learner, outsider.id)).status, 403);
  assert.equal((await send(manager, outsider.id)).status, 403);
  assert.equal((await send(manager, teammate.id, outsider.id)).status, 403);
  assert.equal((await send(manager, teammate.id)).status, 201);
  assert.equal((await send(admin, outsider.id)).status, 201);
});

test('S6: answer keys are visible only to the course owner and admins', async () => {
  for (const user of [learner, otherCreator]) {
    assert.equal((await call('GET', `/assessments/quizzes/${quiz.id}/questions`, user)).status, 403);
    const res = await call('GET', `/assessments/quizzes/${quiz.id}`, user);
    assert.equal(res.status, 200);
    assert.doesNotMatch(res.text, /correctAnswer|explanation/);
  }
  for (const user of [creator, admin]) {
    const res = await call('GET', `/assessments/quizzes/${quiz.id}/questions`, user);
    assert.equal(res.json.data[0].correctAnswer, 'a');
  }
});
