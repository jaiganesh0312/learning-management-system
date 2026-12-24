const { Enrollment, LearningPathCourse } = require('../models');

const isAdmin = (user) => user.permissions.includes('manage_system_settings');

/** Only the creator of a record, or a system admin, may change it. */
const canManage = (user, record) =>
  Boolean(record) && (record.createdBy === user.id || isAdmin(user));

/** Course material: owner, admin, or someone enrolled (directly or via a path). */
async function canAccessContent(user, course) {
  if (canManage(user, course)) return true;
  if (await Enrollment.findOne({ where: { userId: user.id, courseId: course.id } })) return true;

  const links = await LearningPathCourse.findAll({ where: { courseId: course.id } });
  if (links.length === 0) return false;
  return Boolean(await Enrollment.findOne({
    where: { userId: user.id, learningPathId: links.map((link) => link.learningPathId) },
  }));
}

/** Drafts and archived courses are hidden from everyone without access. */
const canViewCourse = async (user, course) =>
  Boolean(course) && (course.status === 'published' || canAccessContent(user, course));

module.exports = { isAdmin, canManage, canAccessContent, canViewCourse };
