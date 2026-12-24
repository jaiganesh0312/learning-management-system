const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const limit = require('../middlewares/authRateLimit');

router.post('/register', limit.register, authController.register);
router.post('/verify-otp', limit.perIp, limit.otp, authController.verifyOtp);
router.post('/resend-otp', limit.perIp, limit.resend, authController.resendOtp);
router.post('/login', limit.perIp, limit.login, authController.login);
router.post('/set-password', authMiddleware, authController.setPassword);
router.post('/update-password', authMiddleware, authController.updatePassword);

module.exports = router;
