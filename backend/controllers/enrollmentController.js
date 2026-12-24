const { Enrollment, Course, LearningPath, CourseProgress, CourseMaterial, User, Department, Certificate } = require('../models');
const { createAuditLog } = require('../utils/auditLogger');
const { canActOnUsers } = require('../utils/teamScope');
const { presentMaterial } = require('../utils/media');
const { creditSince, watchedEnough } = require('../utils/watchTime');
const { Op } = require('sequelize');
const { syncPathEnrollment, syncPathsForCourse } = require('../utils/pathProgress');

/**
 * Enroll user in a course or learning path
 */
const enrollUser = async (req, res) => {
  try {
    let { userId, courseId, learningPathId, dueDate } = req.body;

    // Validate request
    if (!courseId && !learningPathId) {
      return res.status(400).json({ success: false, message: 'Must provide courseId or learningPathId' });
    }

    // Support self-enrollment: use current user if userId not provided
    if (!userId) {
      userId = req.user.id;
    }

    const isSelf = userId === req.user.id;

    if (isSelf) {
      // Self-enrolment: published content only, and no self-chosen deadline
      if (!req.user.permissions.includes('browse_courses')) {
        return res.status(403).json({ success: false, message: 'Not authorized to enroll' });
      }
      if (courseId) {
        const course = await Course.findByPk(courseId);
        if (!course || course.status !== 'published') {
          return res.status(404).json({ success: false, message: 'Course not found' });
        }
      }
      if (learningPathId) {
        const path = await LearningPath.findByPk(learningPathId);
        if (!path || !path.isPublished) {
          return res.status(404).json({ success: false, message: 'Learning path not found' });
        }
      }
      dueDate = null;
    } else if (
      !req.user.permissions.includes('enroll_user') ||
      !(await canActOnUsers(req.user, [userId]))
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to enroll this user' });
    }

    // Check if user exists
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check existing enrollment
    const whereClause = { userId };
    if (courseId) whereClause.courseId = courseId;
    if (learningPathId) whereClause.learningPathId = learningPathId;

    const existingEnrollment = await Enrollment.findOne({ where: whereClause });
    if (existingEnrollment) {
      return res.status(400).json({ success: false, message: 'User already enrolled' });
    }

    // Create enrollment
    const enrollment = await Enrollment.create({
      userId,
      courseId,
      learningPathId,
      enrolledBy: req.user.id,
      dueDate,
      status: 'not_started',
      progress: 0,
    });

    await syncPathEnrollment(enrollment);

    await createAuditLog({
      action: 'ENROLL_USER',
      resource: 'Enrollment',
      resourceId: enrollment.id,
      details: { userId, courseId, learningPathId }
    }, req);

    res.status(201).json({
      success: true,
      message: 'Enrollment successful',
      data: enrollment,
    });
  } catch (error) {
    console.error('Error enrolling user:', error);
    res.status(500).json({
      success: false,
      message: 'Error enrolling user',
      error: error.message,
    });
  }
};

/**
 * Get enrollments for current user
 */
const getMyEnrollments = async (req, res) => {
  try {
    const { status, type } = req.query;
    const whereClause = { userId: req.user.id };

    // Refresh path progress first: covers older enrollments and edited paths
    const pathEnrollments = await Enrollment.findAll({
      where: { userId: req.user.id, learningPathId: { [Op.not]: null } },
    });
    for (const enrollment of pathEnrollments) await syncPathEnrollment(enrollment);

    if (status) whereClause.status = status;
    
    // Filter by type (course or learning path)
    if (type === 'course') whereClause.courseId = { [Op.not]: null };
    if (type === 'learning_path') whereClause.learningPathId = { [Op.not]: null };

    const enrollments = await Enrollment.findAll({
      where: whereClause,
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'title', 'thumbnail', 'duration', 'level', 'description'],
        },
        {
          model: LearningPath,
          as: 'learningPath',
          attributes: ['id', 'name', 'thumbnail', 'duration', 'type'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.status(200).json({
      success: true,
      data: enrollments,
    });
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching enrollments',
      error: error.message,
    });
  }
};

/**
 * Update progress for a specific material
 */
const updateProgress = async (req, res) => {
  try {
    const { enrollmentId } = req.params;
    const {
      courseMaterialId,
      status,
      lastPlaybackPosition,
      playbackSpeed,
      completionPercentage
    } = req.body;

    const enrollment = await Enrollment.findByPk(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }

    if (enrollment.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (status && !['in_progress', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const material = courseMaterialId && enrollment.courseId
      ? await CourseMaterial.findOne({ where: { id: courseMaterialId, courseId: enrollment.courseId } })
      : null;
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material is not part of this course' });
    }

    const [progressRecord] = await CourseProgress.findOrCreate({
      where: { enrollmentId, courseMaterialId },
      defaults: { status: 'in_progress' },
    });

    let notes = {};
    try {
      notes = progressRecord.notes ? JSON.parse(progressRecord.notes) : {};
    } catch (e) {
      notes = {};
    }

    const now = new Date();
    // Time spent comes from the server clock; any client value is ignored
    const timeSpent = (progressRecord.timeSpent || 0) + creditSince(progressRecord.lastAccessedAt, now);
    const alreadyDone = progressRecord.status === 'completed';
    const completes = alreadyDone || (status === 'completed' && watchedEnough(material, timeSpent));

    const reported = Number(completionPercentage);
    let percentage = Number.isFinite(reported)
      ? Math.min(Math.max(reported, 0), 100)
      : Number(progressRecord.completionPercentage) || 0;
    if (completes) percentage = 100;
    else if (status === 'completed') percentage = Math.min(percentage, 99);

    await progressRecord.update({
      status: completes ? 'completed' : 'in_progress',
      timeSpent,
      completionPercentage: percentage,
      lastAccessedAt: now,
      completedAt: completes ? progressRecord.completedAt || now : null,
      notes: JSON.stringify({
        lastPlaybackPosition: lastPlaybackPosition ?? notes.lastPlaybackPosition ?? 0,
        playbackSpeed: playbackSpeed ?? notes.playbackSpeed ?? 1,
      }),
    });

    // Recalculate overall enrollment progress
    await calculateEnrollmentProgress(enrollmentId);
    await syncPathsForCourse(req.user.id, enrollment.courseId);

    await createAuditLog({
      action: 'UPDATE_PROGRESS',
      resource: 'CourseProgress',
      resourceId: progressRecord.id,
      details: { enrollmentId, courseMaterialId, status, timeSpent }
    }, req);

    res.status(200).json({
      success: true,
      message: 'Progress updated',
      data: progressRecord,
    });
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating progress',
      error: error.message,
    });
  }
};

/**
 * Helper to calculate overall progress
 */
const calculateEnrollmentProgress = async (enrollmentId) => {
  try {
    const enrollment = await Enrollment.findByPk(enrollmentId, {
      include: [{ model: Course, as: 'course' }]
    });

    if (!enrollment || !enrollment.courseId) return; // Only for course enrollments for now

    // Get total materials count
    const totalMaterials = await CourseMaterial.count({
      where: { courseId: enrollment.courseId, isRequired: true }
    });

    if (totalMaterials === 0) return;

    // Get completed materials count
    const completedMaterials = await CourseProgress.count({
      where: { 
        enrollmentId, 
        status: 'completed',
        '$material.isRequired$': true 
      },
      include: [{
        model: CourseMaterial,
        as: 'material',
        required: true
      }]
    });

    const progressPercentage = (completedMaterials / totalMaterials) * 100;
    const newStatus = progressPercentage === 100 ? 'completed' : 'in_progress';

    await enrollment.update({
      progress: progressPercentage,
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date() : null,
    });

    // Generate certificate if completed
    if (newStatus === 'completed') {
      await generateCertificate(enrollment);
    }

  } catch (error) {
    console.error('Error calculating progress:', error);
  }
};

/**
 * Helper to generate certificate
 */
const generateCertificate = async (enrollment) => {
  try {
    // Check if certificate already exists
    const existingCert = await Certificate.findOne({
      where: { enrollmentId: enrollment.id }
    });

    if (existingCert) return;

    const certificateNumber = `CERT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    await Certificate.create({
      userId: enrollment.userId,
      courseId: enrollment.courseId,
      learningPathId: enrollment.learningPathId,
      enrollmentId: enrollment.id,
      certificateNumber,
      title: enrollment.course ? enrollment.course.title : 'Learning Path Completion',
      completionDate: new Date(),
      issuedAt: new Date(),
    });

  } catch (error) {
    console.error('Error generating certificate:', error);
  }
};

/**
 * Get enrollment by course ID for current user
 */
const getEnrollmentByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const enrollment = await Enrollment.findOne({
      where: {
        userId: req.user.id,
        courseId,
      },
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'title', 'thumbnail', 'duration', 'level'],
        },
      ],
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Not enrolled in this course',
        isEnrolled: false,
      });
    }

    res.status(200).json({
      success: true,
      isEnrolled: true,
      data: enrollment,
    });
  } catch (error) {
    console.error('Error fetching enrollment by course:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching enrollment',
      error: error.message,
    });
  }
};

/**
 * Get enrollment details with all materials and progress
 */
const getEnrollmentDetails = async (req, res) => {
  try {
    const { enrollmentId } = req.params;

    const enrollment = await Enrollment.findByPk(enrollmentId, {
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'title', 'description', 'thumbnail', 'duration', 'level'],
          include: [
            {
              model: CourseMaterial,
              as: 'materials',
              order: [['order', 'ASC']],
            },
          ],
        },
        {
          model: LearningPath,
          as: 'learningPath',
          attributes: ['id', 'name', 'description', 'thumbnail', 'duration'],
        },
      ],
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found',
      });
    }

    // Check authorization
    if (enrollment.userId !== req.user.id && !req.user.permissions.includes('view_all_enrollments')) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this enrollment',
      });
    }

    // Get progress for all materials
    const progressRecords = await CourseProgress.findAll({
      where: { enrollmentId: enrollment.id },
      include: [
        {
          model: CourseMaterial,
          as: 'material',
        },
      ],
    });

    // Create a map of material progress
    const progressMap = {};
    progressRecords.forEach((progress) => {
      let notes = {};
      try {
        notes = progress.notes ? JSON.parse(progress.notes) : {};
      } catch (e) {
        notes = {};
      }

      progressMap[progress.courseMaterialId] = {
        id: progress.id,
        status: progress.status,
        timeSpent: progress.timeSpent,
        completionPercentage: progress.completionPercentage,
        lastAccessedAt: progress.lastAccessedAt,
        completedAt: progress.completedAt,
        lastPlaybackPosition: notes.lastPlaybackPosition || 0,
        playbackSpeed: notes.playbackSpeed || 1.0,
      };
    });

    // Attach progress to each material
    if (enrollment.course && enrollment.course.materials) {
      enrollment.course.materials = enrollment.course.materials.map((material) => ({
        ...presentMaterial(material, req.user.id, true),
        progress: progressMap[material.id] || null,
      }));
    }

    const data = enrollment.toJSON();
    if (data.course) data.course.materials = enrollment.course.materials;

    res.status(200).json({
      success: true,
      data: {
        ...data,
        progress: progressMap,
      },
    });
  } catch (error) {
    console.error('Error fetching enrollment details:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching enrollment details',
      error: error.message,
    });
  }
};

module.exports = {
  enrollUser,
  getMyEnrollments,
  updateProgress,
  getEnrollmentByCourse,
  getEnrollmentDetails,
};
