const { Quiz, Question, QuizAttempt, Assignment, Submission, Course, User, Enrollment, sequelize } = require('../models');
const { createAuditLog } = require('../utils/auditLogger');
const { Op } = require('sequelize');
const { canManage, canViewCourse, canAccessContent } = require('../utils/access');
const pick = require('../utils/pick');

const QUIZ_FIELDS = ['title', 'description', 'passingScore', 'timeLimit', 'maxAttempts', 'isRequired',
  'randomizeQuestions', 'showCorrectAnswers', 'availableFrom', 'availableUntil'];

/** 403 unless the requester owns the course (or is an admin). */
const ownsCourse = async (req, res, courseId) => {
  const course = courseId && await Course.findByPk(courseId);
  if (canManage(req.user, course)) return true;
  res.status(403).json({ success: false, message: 'Not authorized' });
  return false;
};

/** 404 for content of a course the requester is not allowed to see. */
const seesCourse = async (req, res, courseId) => {
  if (await canViewCourse(req.user, await Course.findByPk(courseId))) return true;
  res.status(404).json({ success: false, message: 'Not found' });
  return false;
};

/**
 * Answer keys are visible only to the course owner and system admins.
 * A role-wide permission such as edit_course is not enough.
 */
const canSeeAnswers = async (user, courseId) => {
  if (user.permissions.includes('manage_system_settings')) return true;
  if (!user.permissions.includes('edit_quiz')) return false;
  const course = await Course.findByPk(courseId);
  return course?.createdBy === user.id;
};

// --- QUIZ MANAGEMENT ---

/**
 * Create a new quiz
 */
const createQuiz = async (req, res) => {
  try {
    const { courseId, title, description, passingScore, timeLimit, maxAttempts, isRequired, randomizeQuestions, showCorrectAnswers, availableFrom, availableUntil } = req.body;

    if (!(await ownsCourse(req, res, courseId))) return;

    const quiz = await Quiz.create({
      courseId,
      title,
      description,
      passingScore,
      timeLimit,
      maxAttempts,
      isRequired,
      randomizeQuestions,
      showCorrectAnswers,
      availableFrom,
      availableUntil,
    });

    await createAuditLog({
      action: 'CREATE_QUIZ',
      resource: 'Quiz',
      resourceId: quiz.id,
      details: { courseId, title }
    }, req);

    res.status(201).json({
      success: true,
      message: 'Quiz created successfully',
      data: quiz,
    });
  } catch (error) {
    console.error('Error creating quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating quiz',
      error: error.message,
    });
  }
};

/**
 * Add question to quiz
 */
const addQuestion = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { questionText, questionType, options, correctAnswer, points, explanation } = req.body;

    const parent = await Quiz.findByPk(quizId);
    if (!parent) return res.status(404).json({ success: false, message: 'Quiz not found' });
    if (!(await ownsCourse(req, res, parent.courseId))) return;

    const order = await Question.count({ where: { quizId } });
  
    const question = await Question.create({
      quizId,
      questionText,
      questionType,
      options,
      correctAnswer,
      points,
      order,
      explanation,
    });

    res.status(201).json({
      success: true,
      message: 'Question added successfully',
      data: question,
    });
  } catch (error) {
    console.error('Error adding question:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding question',
      error: error.message,
    });
  }
};

/**
 * Get quiz with questions
 */
const getQuiz = async (req, res) => {
  try {
    const { id } = req.params;

    const quiz = await Quiz.findByPk(id, {
      include: [{
        model: Question,
        as: 'questions',
        attributes: { exclude: ['correctAnswer', 'explanation'] }, // Hide answers for learners
        order: [['order', 'ASC']],
      }],
    });

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    if (!(await seesCourse(req, res, quiz.courseId))) return;

    if (await canSeeAnswers(req.user, quiz.courseId)) {
      const fullQuiz = await Quiz.findByPk(id, {
        include: [{ model: Question, as: 'questions' }],
      });
      return res.status(200).json({ success: true, data: fullQuiz });
    }

    res.status(200).json({
      success: true,
      data: quiz,
    });
  } catch (error) {
    console.error('Error fetching quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching quiz',
      error: error.message,
    });
  }
};

// Allowance for network delay when a timed quiz is auto-submitted
const TIME_GRACE_SECONDS = 30;

const fail = (status, message) => Object.assign(new Error(message), { statusCode: status });

const sendQuizError = (res, error, message) => {
  if (error.statusCode) {
    return res.status(error.statusCode).json({ success: false, message: error.message });
  }
  console.error(`${message}:`, error);
  return res.status(500).json({ success: false, message, error: error.message });
};

/** The quiz, if the requester may take it now. */
const findTakeableQuiz = async (user, quizId) => {
  const quiz = await Quiz.findByPk(quizId, { include: [{ model: Question, as: 'questions' }] });
  const course = quiz && await Course.findByPk(quiz.courseId);
  if (!course || !(await canViewCourse(user, course))) throw fail(404, 'Quiz not found');
  if (!(await canAccessContent(user, course))) throw fail(403, 'Enroll in this course to take the quiz');
  const now = new Date();
  if (quiz.availableFrom && now < quiz.availableFrom) throw fail(403, 'This quiz is not open yet');
  if (quiz.availableUntil && now > quiz.availableUntil) throw fail(403, 'This quiz has closed');
  return quiz;
};

/** Locks the user row so parallel requests cannot slip past the attempt limit. */
const withUserLock = (userId, work) => sequelize.transaction(async (transaction) => {
  await User.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
  return work(transaction);
});

const secondsSince = (date) => Math.max(Math.round((Date.now() - new Date(date)) / 1000), 0);

const isExpired = (quiz, attempt) =>
  Boolean(quiz.timeLimit) && secondsSince(attempt.startedAt) > quiz.timeLimit * 60 + TIME_GRACE_SECONDS;

/** The open attempt, if any. One that has run out of time is closed with no marks. */
const findOpenAttempt = async (quiz, userId, transaction) => {
  const attempt = await QuizAttempt.findOne({
    where: { quizId: quiz.id, userId, status: 'in_progress' },
    transaction,
  });
  if (!attempt || !isExpired(quiz, attempt)) return attempt;
  await attempt.update({
    status: 'graded', score: 0, pointsEarned: 0, passed: false,
    submittedAt: new Date(), gradedAt: new Date(),
  }, { transaction });
  return null;
};

const createAttempt = async (quiz, userId, transaction) => {
  const used = await QuizAttempt.count({ where: { quizId: quiz.id, userId }, transaction });
  if (quiz.maxAttempts && used >= quiz.maxAttempts) {
    return null;
  }
  const enrollment = await Enrollment.findOne({
    where: { userId, courseId: quiz.courseId },
    transaction,
  });
  return QuizAttempt.create({
    userId,
    quizId: quiz.id,
    enrollmentId: enrollment?.id || null,
    attemptNumber: used + 1,
    status: 'in_progress',
    startedAt: new Date(),
  }, { transaction });
};

/**
 * Start an attempt, or resume the open one. The server clock runs from here.
 */
const startQuizAttempt = async (req, res) => {
  try {
    const quiz = await findTakeableQuiz(req.user, req.params.quizId);
    const attempt = await withUserLock(req.user.id, async (transaction) =>
      (await findOpenAttempt(quiz, req.user.id, transaction))
        || createAttempt(quiz, req.user.id, transaction));
    if (!attempt) throw fail(403, 'You have reached the maximum number of attempts');

    res.status(200).json({
      success: true,
      data: {
        attempt,
        timeRemaining: quiz.timeLimit
          ? Math.max(quiz.timeLimit * 60 - secondsSince(attempt.startedAt), 0)
          : null,
      },
    });
  } catch (error) {
    sendQuizError(res, error, 'Error starting quiz');
  }
};

/** Accepts { questionId: answer } or [{ questionId, answer }]. */
const toAnswerMap = (answers) => {
  if (Array.isArray(answers)) {
    return Object.fromEntries(answers.map((a) => [a?.questionId, a?.answer]));
  }
  if (answers && typeof answers === 'object') return answers;
  throw fail(400, 'Answers are required');
};

const sameAnswer = (given, correct) => {
  if (given === undefined || given === null || correct === null) return false;
  if (Array.isArray(correct)) {
    return Array.isArray(given) && given.length === correct.length
      && correct.every((value) => given.map(String).includes(String(value)));
  }
  return String(given) === String(correct);
};

/**
 * Submit quiz attempt
 */
const submitQuizAttempt = async (req, res) => {
  try {
    const { quizId } = req.params;
    const answers = toAnswerMap(req.body.answers);
    const quiz = await findTakeableQuiz(req.user, quizId);

    // Points are DECIMAL columns, which arrive as strings
    let earned = 0;
    let totalPoints = 0;
    const review = quiz.questions.map((question) => {
      const points = Number(question.points);
      const isCorrect = sameAnswer(answers[question.id], question.correctAnswer);
      totalPoints += points;
      if (isCorrect) earned += points;
      return {
        questionId: question.id,
        isCorrect,
        ...(quiz.showCorrectAnswers && {
          correctAnswer: question.correctAnswer,
          explanation: question.explanation,
        }),
      };
    });
    if (totalPoints <= 0) throw fail(400, 'This quiz has no questions to grade');

    const percentage = Math.round((earned / totalPoints) * 10000) / 100;
    const passed = percentage >= quiz.passingScore;

    const attempt = await withUserLock(req.user.id, async (transaction) => {
      const open = await QuizAttempt.findOne({
        where: { quizId, userId: req.user.id, status: 'in_progress' },
        transaction,
      });
      // Committed, not thrown, so that the expired attempt stays closed
      if (open && isExpired(quiz, open)) {
        await findOpenAttempt(quiz, req.user.id, transaction);
        return { error: 'Time limit exceeded' };
      }
      if (!open && quiz.timeLimit) return { error: 'Start the quiz before submitting' };

      const current = open || await createAttempt(quiz, req.user.id, transaction);
      if (!current) return { error: 'You have reached the maximum number of attempts' };

      await current.update({
        answers,
        score: percentage,
        pointsEarned: earned,
        totalPoints,
        passed,
        status: 'graded',
        submittedAt: new Date(),
        gradedAt: new Date(),
        timeSpent: open ? secondsSince(open.startedAt) : null,
      }, { transaction });
      return { record: current };
    });
    if (attempt.error) throw fail(403, attempt.error);

    await createAuditLog({
      action: 'SUBMIT_QUIZ',
      resource: 'QuizAttempt',
      resourceId: attempt.record.id,
      details: { quizId, score: percentage, passed }
    }, req);

    res.status(201).json({
      success: true,
      message: 'Quiz submitted successfully',
      data: {
        attempt: attempt.record,
        passed,
        score: earned,
        totalScore: totalPoints,
        totalPoints,
        percentage,
        review,
      },
    });
  } catch (error) {
    sendQuizError(res, error, 'Error submitting quiz');
  }
};

// --- ASSIGNMENT MANAGEMENT ---

/**
 * Create assignment
 */
const createAssignment = async (req, res) => {
  try {
    const { courseId, title, description, instructions, dueDate, maxScore, submissionType, allowedFileTypes, maxFileSize, isRequired } = req.body;

    if (!(await ownsCourse(req, res, courseId))) return;

    const assignment = await Assignment.create({
      courseId,
      title,
      description,
      instructions,
      dueDate,
      maxScore,
      submissionType,
      allowedFileTypes,
      maxFileSize,
      isRequired,
    });

    await createAuditLog({
      action: 'CREATE_ASSIGNMENT',
      resource: 'Assignment',
      resourceId: assignment.id,
      details: { courseId, title }
    }, req);

    res.status(201).json({
      success: true,
      message: 'Assignment created successfully',
      data: assignment,
    });
  } catch (error) {
    console.error('Error creating assignment:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating assignment',
      error: error.message,
    });
  }
};

/**
 * Get assignment details
 */
const getAssignment = async (req, res) => {
  try {
    const { id } = req.params;

    const assignment = await Assignment.findByPk(id, {
      include: [{
        model: Course,
        as: 'course',
        attributes: ['id', 'title', 'createdBy']
      }]
    });

    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    if (!(await seesCourse(req, res, assignment.courseId))) return;

    res.status(200).json({
      success: true,
      data: assignment,
    });
  } catch (error) {
    console.error('Error fetching assignment:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching assignment',
      error: error.message,
    });
  }
};

/**
 * Submit assignment
 */
const submitAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { enrollmentId, content } = req.body;
    
    // Handle file upload if present
    const attachments = req.files ? req.files.map(f => `/uploads/assignments/${f.filename}`) : [];

    const submission = await Submission.create({
      assignmentId,
      userId: req.user.id,
      enrollmentId,
      content,
      attachments,
      status: 'submitted',
      submittedAt: new Date(),
    });

    await createAuditLog({
      action: 'SUBMIT_ASSIGNMENT',
      resource: 'Submission',
      resourceId: submission.id,
      details: { assignmentId, enrollmentId }
    }, req);

    res.status(201).json({
      success: true,
      message: 'Assignment submitted successfully',
      data: submission,
    });
  } catch (error) {
    console.error('Error submitting assignment:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting assignment',
      error: error.message,
    });
  }
};

/**
 * Grade submission
 */
const gradeSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { score, feedback } = req.body;

    const submission = await Submission.findByPk(submissionId, {
      include: [{ model: Assignment, as: 'assignment' }],
    });
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }
    if (!(await ownsCourse(req, res, submission.assignment?.courseId))) return;

    await submission.update({
      score,
      feedback,
      status: 'graded',
      gradedBy: req.user.id,
      gradedAt: new Date(),
    });

    await createAuditLog({
      action: 'GRADE_SUBMISSION',
      resource: 'Submission',
      resourceId: submission.id,
      details: { score, status: 'graded' }
    }, req);

    res.status(200).json({
      success: true,
      message: 'Submission graded successfully',
      data: submission,
    });
  } catch (error) {
    console.error('Error grading submission:', error);
    res.status(500).json({
      success: false,
      message: 'Error grading submission',
      error: error.message,
    });
  }
};

/**
 * Delete quiz
 */
const deleteQuiz = async (req, res) => {
  try {
    const { id } = req.params;

    const quiz = await Quiz.findByPk(id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    // Check permissions
    const course = await Course.findByPk(quiz.courseId);
    if (!canManage(req.user, course)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await quiz.destroy();

    await createAuditLog({
      action: 'DELETE_QUIZ',
      resource: 'Quiz',
      resourceId: id,
      details: { title: quiz.title }
    }, req);

    res.status(200).json({
      success: true,
      message: 'Quiz deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting quiz',
      error: error.message,
    });
  }
};

/**
 * Delete assignment
 */
const deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;

    const assignment = await Assignment.findByPk(id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    // Check permissions
    const course = await Course.findByPk(assignment.courseId);
    if (!canManage(req.user, course)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await assignment.destroy();

    await createAuditLog({
      action: 'DELETE_ASSIGNMENT',
      resource: 'Assignment',
      resourceId: id,
      details: { title: assignment.title }
    }, req);

    res.status(200).json({
      success: true,
      message: 'Assignment deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting assignment:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting assignment',
      error: error.message,
    });
  }
};

/**
 * Get all submissions with filtering
 */
const getSubmissions = async (req, res) => {
  try {
    const { page = 1, limit = 10, courseId, assignmentId, status, search } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status) whereClause.status = status;
    if (assignmentId) whereClause.assignmentId = assignmentId;

    const assignmentInclude = {
      model: Assignment,
      as: 'assignment',
      attributes: ['id', 'title', 'maxScore', 'courseId'],
      include: [{
          model: Course,
          as: 'course',
          attributes: ['id', 'title'],
          where: courseId ? { id: courseId } : undefined
      }]
    };

    const userInclude = {
        model: User,
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'email',]
    };

    if (search) {
        userInclude.where = {
            [Op.or]: [
                { firstName: { [Op.iLike]: `%${search}%` } },
                { lastName: { [Op.iLike]: `%${search}%` } },
                { email: { [Op.iLike]: `%${search}%` } }
            ]
        };
    }

    // If not admin, restrict to courses created by the user
    if (!req.user.permissions.includes('manage_system_settings')) {
         assignmentInclude.include[0].where = {
             ...assignmentInclude.include[0].where,
             createdBy: req.user.id
         };
    }

    const { count, rows } = await Submission.findAndCountAll({
      where: whereClause,
      include: [
        assignmentInclude,
        userInclude
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['submittedAt', 'DESC']],
    });

    res.status(200).json({
      success: true,
      data: {
        submissions: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching submissions',
      error: error.message,
    });
  }
};

/**
 * Get quiz attempts for current user
 */
const getQuizAttempts = async (req, res) => {
  try {
    const { quizId } = req.params;

    const quiz = await Quiz.findByPk(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    const all = await QuizAttempt.findAll({
      where: { quizId, userId: req.user.id },
      order: [['attemptNumber', 'DESC']],
    });

    // An open attempt that still has time can be resumed
    const attempts = all.filter((a) => a.status !== 'in_progress' || isExpired(quiz, a));
    const attemptCount = attempts.length;
    const canAttempt = !quiz.maxAttempts || attemptCount < quiz.maxAttempts;
    const remainingAttempts = quiz.maxAttempts ? Math.max(quiz.maxAttempts - attemptCount, 0) : null;

    res.status(200).json({
      success: true,
      data: {
        attempts,
        canAttempt,
        remainingAttempts,
        maxAttempts: quiz.maxAttempts
      },
    });
  } catch (error) {
    console.error('Error fetching quiz attempts:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching quiz attempts',
      error: error.message,
    });
  }
};

/**
 * Get my submissions for an assignment
 */
const getMySubmissions = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findByPk(assignmentId);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    const submissions = await Submission.findAll({
      where: { assignmentId, userId: req.user.id },
      order: [['submittedAt', 'DESC']],
    });

    res.status(200).json({
      success: true,
      data: { submissions },
    });
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching submissions',
      error: error.message,
    });
  }
};

/**
 * Get all assessments for a course
 */
const getCourseAssessments = async (req, res) => {
  try {
    const { courseId } = req.params;
    if (!(await seesCourse(req, res, courseId))) return;

    const quizzes = await Quiz.findAll({
      where: { courseId },
      attributes: { exclude: [] },
      include: [{
        model: Question,
        as: 'questions',
        attributes: ['id'] // Just count
      }],
      order: [['createdAt', 'ASC']],
    });

    const assignments = await Assignment.findAll({
      where: { courseId },
      order: [['createdAt', 'ASC']],
    });

    // Add question count to quizzes
    const quizzesWithCount = quizzes.map(quiz => ({
      ...quiz.toJSON(),
      questionCount: quiz.questions?.length || 0
    }));

    res.status(200).json({
      success: true,
      data: {
        quizzes: quizzesWithCount,
        assignments,
      },
    });
  } catch (error) {
    console.error('Error fetching course assessments:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching course assessments',
      error: error.message,
    });
  }
};

/**
 * Update quiz
 */
const updateQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = pick(req.body, QUIZ_FIELDS);

    const quiz = await Quiz.findByPk(id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    // Check permissions
    const course = await Course.findByPk(quiz.courseId);
    if (!canManage(req.user, course)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await quiz.update(updateData);

    await createAuditLog({
      action: 'UPDATE_QUIZ',
      resource: 'Quiz',
      resourceId: quiz.id,
      details: { updateData }
    }, req);

    res.status(200).json({
      success: true,
      message: 'Quiz updated successfully',
      data: quiz,
    });
  } catch (error) {
    console.error('Error updating quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating quiz',
      error: error.message,
    });
  }
};

/**
 * Delete question
 */
const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    const question = await Question.findByPk(id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    // Check permissions via quiz
    const quiz = await Quiz.findByPk(question.quizId);
    const course = await Course.findByPk(quiz.courseId);
    if (!canManage(req.user, course)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const quizId = question.quizId;
    await question.destroy();

    // Reorder remaining questions to ensure sequential order
    const remainingQuestions = await Question.findAll({
      where: { quizId },
      order: [['order', 'ASC']],
    });

    // Update order for each remaining question
    await Promise.all(
      remainingQuestions.map((q, index) =>
        q.update({ order: index })
      )
    );

    await createAuditLog({
      action: 'DELETE_QUESTION',
      resource: 'Question',
      resourceId: id,
      details: { quizId }
    }, req);

    res.status(200).json({
      success: true,
      message: 'Question deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting question',
      error: error.message,
    });
  }
};

/**
 * Get quiz questions
 */
const getQuizQuestions = async (req, res) => {
  try {
    const { quizId } = req.params;

    const quiz = await Quiz.findByPk(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    if (!(await canSeeAnswers(req.user, quiz.courseId))) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const questions = await Question.findAll({
      where: { quizId },
      order: [['order', 'ASC']],
    });

    res.status(200).json({
      success: true,
      data: questions,
    });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching questions',
      error: error.message,
    });
  }
};

/**
 * Update question order
 */
const updateQuestionOrder = async (req, res) => {
  try {
    const { quizId } = req.params;
    const { questions } = req.body; // Array of { id, order }

    const quiz = await Quiz.findByPk(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    // Check permissions
    const course = await Course.findByPk(quiz.courseId);
    if (!canManage(req.user, course)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Update order for each question
    await Promise.all(
      questions.map(({ id, order }) =>
        Question.update({ order }, { where: { id, quizId } })
      )
    );

    await createAuditLog({
      action: 'REORDER_QUESTIONS',
      resource: 'Question',
      resourceId: quizId,
      details: { questionCount: questions.length }
    }, req);

    res.status(200).json({
      success: true,
      message: 'Questions reordered successfully',
    });
  } catch (error) {
    console.error('Error reordering questions:', error);
    res.status(500).json({
      success: false,
      message: 'Error reordering questions',
      error: error.message,
    });
  }
};

module.exports = {
  createQuiz,
  updateQuiz,
  addQuestion,
  deleteQuestion,
  getQuiz,
  getQuizQuestions,
  deleteQuiz,
  startQuizAttempt,
  submitQuizAttempt,
  getQuizAttempts,
  updateQuestionOrder,
  createAssignment,
  getAssignment,
  deleteAssignment,
  submitAssignment,
  gradeSubmission,
  getSubmissions,
  getMySubmissions,
  getCourseAssessments,
};
