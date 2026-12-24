/**
 * Feature regression tests. Same disposable database rule as security.test.js:
 *   DATABASE_NAME=lms_test npm test
 */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

require('dotenv').config();
if (!process.env.DATABASE_NAME?.endsWith('_test')) {
  throw new Error('Refusing to run: DATABASE_NAME must end in "_test" (tables are dropped)');
}
process.env.JWT_SECRET ||= 'test-secret';
process.env.NODE_ENV = 'development'; // OTPs are logged, not emailed

const bcrypt = require('bcryptjs');
const app = require('../app');
const M = require('../models');
const seedRoles = require('../seeders/seedRoles');

let server, base, admin, learner, manager, teammate, course, material, department;

async function call(method, url, user, body) {
  const res = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(user && { Authorization: `Bearer ${user.token}` }) },
    body: body && JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, json };
}

async function makeUser(name, roleName, extra = {}) {
  const role = await M.Role.findOne({ where: { name: roleName } });
  const user = await M.User.create({
    email: `${name}@example.com`,
    password: await bcrypt.hash('Passw0rd!', 4),
    firstName: name,
    lastName: 'Person',
    isEmailVerified: true,
    activeRoleId: role.id,
    ...extra,
  });
  await M.UserRole.create({ userId: user.id, roleId: role.id });
  const res = await call('POST', '/auth/login', null, { email: user.email, password: 'Passw0rd!' });
  return { id: user.id, email: user.email, token: res.json.token };
}

async function makeQuiz(extra = {}) {
  const quiz = await M.Quiz.create({ courseId: course.id, title: 'Q', passingScore: 70, ...extra });
  const q = (points, correctAnswer) =>
    M.Question.create({ quizId: quiz.id, questionText: '?', correctAnswer, points });
  const questions = [await q(1.5, 'a'), await q(2.5, 'b')];
  return { quiz, answers: { [questions[0].id]: 'a', [questions[1].id]: 'b' }, questions };
}

before(async () => {
  await M.sequelize.sync({ force: true });
  await seedRoles();
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
  admin = await makeUser('admin', 'super_admin');
  manager = await makeUser('manager', 'department_manager');
  department = await M.Department.create({ name: 'Team', managerId: manager.id });
  teammate = await makeUser('teammate', 'learner', { departmentId: department.id });
  learner = await makeUser('learner', 'learner');
  course = await M.Course.create({ title: 'C', status: 'published', createdBy: admin.id });
  material = await M.CourseMaterial.create({ courseId: course.id, title: 'Doc', type: 'document' });
  await M.Enrollment.create({ userId: learner.id, courseId: course.id });
});

after(async () => {
  server.close();
  await M.sequelize.close();
});

test('quiz: decimal points are added and attempts are limited, also in parallel', async () => {
  const { quiz, questions } = await makeQuiz({ maxAttempts: 2 });
  const url = `/assessments/quizzes/${quiz.id}/submit`;
  const answers = [{ questionId: questions[0].id, answer: 'a' }, { questionId: questions[1].id, answer: 'x' }];
  const first = await call('POST', url, learner, { answers });
  assert.equal(first.status, 201);
  assert.equal(first.json.data.score, 1.5);
  assert.equal(first.json.data.totalScore, 4);
  assert.equal(first.json.data.percentage, 37.5);
  const results = await Promise.all([1, 2, 3].map(() => call('POST', url, learner, { answers })));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 403, 403]);
});

test('quiz: enrolment and the server clock are enforced', async () => {
  const { quiz, answers } = await makeQuiz({ timeLimit: 1, maxAttempts: 2 });
  const url = `/assessments/quizzes/${quiz.id}`;
  assert.equal((await call('POST', `${url}/submit`, teammate, { answers })).status, 403);
  assert.equal((await call('POST', `${url}/submit`, learner, { answers })).status, 403); // not started

  await call('POST', `${url}/start`, learner);
  await M.QuizAttempt.update({ startedAt: new Date(Date.now() - 120000) }, { where: { quizId: quiz.id } });
  const late = await call('POST', `${url}/submit`, learner, { answers, timeSpent: 1 });
  assert.equal(late.json.message, 'Time limit exceeded');

  assert.equal((await call('POST', `${url}/start`, learner)).status, 200);
  assert.equal((await call('POST', `${url}/submit`, learner, { answers })).json.data.percentage, 100);
  assert.equal((await call('POST', `${url}/start`, learner)).status, 403);
});

test('learning path progress follows its courses and issues a certificate', async () => {
  const path = await M.LearningPath.create({ name: 'Path', createdBy: admin.id, isPublished: true });
  await M.LearningPathCourse.create({ learningPathId: path.id, courseId: course.id });
  const second = await M.Course.create({ title: 'D', status: 'published', createdBy: admin.id });
  await M.LearningPathCourse.create({ learningPathId: path.id, courseId: second.id });
  assert.equal((await call('POST', '/enrollments', learner, { learningPathId: path.id })).status, 201);

  const courseEnrollment = await M.Enrollment.findOne({ where: { userId: learner.id, courseId: course.id } });
  await call('POST', `/enrollments/${courseEnrollment.id}/progress`, learner,
    { courseMaterialId: material.id, status: 'completed' });
  const find = () => M.Enrollment.findOne({ where: { userId: learner.id, learningPathId: path.id } });
  assert.equal(Number((await find()).progress), 50);

  await M.Enrollment.update({ status: 'completed', progress: 100 }, { where: { userId: learner.id, courseId: second.id } });
  await Promise.all([1, 2].map(() => call('GET', '/enrollments/my-enrollments', learner)));
  const done = await find();
  assert.equal(done.status, 'completed');
  assert.equal(await M.Certificate.count({ where: { enrollmentId: done.id } }), 1);
});

test('certificates generate, view and download', async () => {
  const enrollment = await M.Enrollment.create({
    userId: teammate.id, courseId: course.id, status: 'completed', completedAt: new Date(),
  });
  const made = await call('POST', `/certificates/generate/${enrollment.id}`, teammate);
  assert.equal(made.status, 201);
  assert.equal(made.json.data.metadata.userName, 'teammate Person');
  const url = `/certificates/${made.json.data.id}`;
  assert.equal((await call('GET', url, teammate)).status, 200);
  const pdf = await fetch(`${base}${url}?download=true`, { headers: { Authorization: `Bearer ${teammate.token}` } });
  assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 4).toString(), '%PDF');
});

test('compliance: assign, remind and escalate; managers stay within their team', async () => {
  const path = await M.LearningPath.create({ name: 'GDPR', type: 'compliance', createdBy: admin.id });
  const assigned = await call('POST', '/compliance/bulk-assign', admin,
    { pathId: path.id, userIds: [teammate.id, learner.id], dueDate: '2020-01-01' });
  assert.equal(assigned.status, 201);
  assert.equal(assigned.json.data.newEnrollments, 2);
  const mine = await call('POST', '/compliance/reminders', manager, { reminderType: 'overdue' });
  assert.equal(mine.json.data.remindersSent, 1);
  const all = await call('POST', '/compliance/reminders', admin, { reminderType: 'all' });
  assert.equal(all.json.data.remindersSent, 2);
  const escalated = await call('POST', '/compliance/escalate', admin, {});
  assert.equal(escalated.status, 201);
  assert.equal(escalated.json.data.escalationsSent, 1);
});

test('passwords can be changed, but not overwritten without the old one', async () => {
  assert.equal((await call('POST', '/auth/set-password', learner, { password: 'Takeover1!' })).status, 400);
  const changed = await call('POST', '/auth/update-password', learner,
    { oldPassword: 'Passw0rd!', newPassword: 'NewPassw0rd!' });
  assert.equal(changed.status, 200);
  const login = await call('POST', '/auth/login', null, { email: learner.email, password: 'NewPassw0rd!' });
  assert.equal(login.status, 200);
});

test('user search and course pagination', async () => {
  const found = await call('GET', '/roles/users?search=teammate%20per', admin);
  assert.equal(found.status, 200);
  assert.equal(found.json.data.pagination.total, 1);
  const courses = await call('GET', '/courses', admin);
  assert.equal(courses.json.data.pagination.total, await M.Course.count());
});

test('resend OTP replaces an expired code, is rate limited and reveals nothing', async () => {
  const user = await M.User.create({ email: 'new@example.com', otpHash: 'old', otpExpires: new Date(0) });
  const send = (email) => call('POST', '/auth/resend-otp', null, { email });
  const real = await send(user.email);
  const unknown = await send('nobody@example.com');
  assert.deepEqual(real.json, unknown.json);
  await user.reload();
  assert.notEqual(user.otpHash, 'old');
  assert.ok(user.otpExpires > new Date());
  await send(user.email);
  await send(user.email);
  assert.equal((await send(user.email)).status, 429);
});
