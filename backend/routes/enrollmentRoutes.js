const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const enrollmentController = require('../controllers/enrollmentController');

router.use(authMiddleware);

// Learner routes
router.get('/my-enrollments', enrollmentController.getMyEnrollments);
router.get('/course/:courseId', enrollmentController.getEnrollmentByCourse);
router.get('/:enrollmentId/details', enrollmentController.getEnrollmentDetails);
router.post(
  '/:enrollmentId/progress', 
  enrollmentController.updateProgress
);

// Self-enrolment (learners) and enrolling others (managers/admins).
// The controller decides which of the two the requester is allowed to do.
router.post('/', enrollmentController.enrollUser);

module.exports = router;
