const { Op } = require('sequelize');
const { Enrollment, Course, LearningPath, LearningPathCourse, Certificate, User, sequelize } = require('../models');

/** Published, required courses of a path. */
const requiredCourseIds = async (learningPathId, transaction) => {
  const links = await LearningPathCourse.findAll({
    where: { learningPathId, isRequired: true },
    transaction,
  });
  const courses = await Course.findAll({
    where: { id: links.map((link) => link.courseId), status: 'published' },
    attributes: ['id'],
    transaction,
  });
  return courses.map((course) => course.id);
};

const issueCertificate = async (enrollment, transaction) => {
  const path = await LearningPath.findByPk(enrollment.learningPathId, { transaction });
  await Certificate.findOrCreate({
    where: { enrollmentId: enrollment.id },
    defaults: {
      userId: enrollment.userId,
      learningPathId: enrollment.learningPathId,
      certificateNumber: `CERT-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      title: path?.name || 'Learning Path Completion',
      completionDate: enrollment.completedAt,
    },
    transaction,
  });
};

/**
 * Makes sure the learner is enrolled in each required course of the path, then
 * sets path progress to the average of those course enrollments.
 * A completed path stays completed, even if courses are added later.
 */
const syncPathEnrollment = (enrollment) => sequelize.transaction(async (transaction) => {
  if (!enrollment.learningPathId || enrollment.status === 'completed') return enrollment;
  // Stops parallel requests creating the same course enrollment twice
  await User.findByPk(enrollment.userId, { transaction, lock: transaction.LOCK.UPDATE });

  const courseIds = await requiredCourseIds(enrollment.learningPathId, transaction);
  if (courseIds.length === 0) return enrollment;

  const existing = await Enrollment.findAll({
    where: { userId: enrollment.userId, courseId: { [Op.in]: courseIds } },
    transaction,
  });
  const byCourse = new Map(existing.map((e) => [e.courseId, e]));
  for (const courseId of courseIds) {
    if (byCourse.has(courseId)) continue;
    byCourse.set(courseId, await Enrollment.create({
      userId: enrollment.userId,
      courseId,
      enrolledBy: enrollment.enrolledBy,
      dueDate: enrollment.dueDate,
    }, { transaction }));
  }

  const courses = courseIds.map((id) => byCourse.get(id));
  const done = courses.every((e) => e.status === 'completed');
  const average = courses.reduce(
    (sum, e) => sum + (e.status === 'completed' ? 100 : Number(e.progress || 0)), 0,
  ) / courses.length;
  const started = done || average > 0 || courses.some((e) => e.status === 'in_progress');

  await enrollment.update({
    progress: done ? 100 : Math.min(Math.round(average * 100) / 100, 99.99),
    status: done ? 'completed' : started ? 'in_progress' : enrollment.status,
    startedAt: enrollment.startedAt || (started ? new Date() : null),
    completedAt: done ? new Date() : null,
  }, { transaction });
  if (done) await issueCertificate(enrollment, transaction);
  return enrollment;
});

/** Refresh every path enrollment of a user that contains the course. */
const syncPathsForCourse = async (userId, courseId) => {
  const links = await LearningPathCourse.findAll({ where: { courseId } });
  const enrollments = await Enrollment.findAll({
    where: { userId, learningPathId: links.map((link) => link.learningPathId) },
  });
  for (const enrollment of enrollments) await syncPathEnrollment(enrollment);
};

module.exports = { syncPathEnrollment, syncPathsForCourse };
