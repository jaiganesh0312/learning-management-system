const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { User, Enquiry, Role, UserRole } = require('../models/index');
const { sendOTP } = require('../utils/emailService');
const { JWT_SECRET } = require('../config/auth');



const hashOtp = (otp) => crypto.createHash('sha256').update(otp).digest('hex');

const verifyOtp = (otp, otpHash) => Boolean(otpHash) && hashOtp(otp) === otpHash;

exports.register = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phoneNumber } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phoneNumber,
      role: 'learner', // Default role
      isEmailVerified: false // Assuming email verification is needed, or set to true if not
    });

    // Assign 'learner' role in UserRole table
    const learnerRole = await Role.findOne({ where: { name: 'learner' } });
    if (learnerRole) {
      await UserRole.create({
        userId: user.id,
        roleId: learnerRole.id
      });
      
      // Set as active role
      user.activeRoleId = learnerRole.id;
      await user.save();
    }

    // Generate OTP for phone verification (keeping existing logic)
    const otp = crypto.randomInt(100000, 1000000).toString();

    const hash = crypto.createHash('sha256').update(otp).digest('hex');
    user.otpHash = hash;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
    await user.save();

    // Send OTP via email
    await sendOTP(email, otp);

    res.status(201).json({ success: true, message: 'User registered successfully. Please verify your phone/email.', userId: user.id });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ success: false, message: 'Error registering user' });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body; 
    if (typeof otp !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    let user;
    if (email) {
      user = await User.findOne({ 
        where: { email },
        include: [{
          model: Role,
          as: 'roles',
          attributes: ['id', 'name', 'displayName', 'permissions'],
          through: { attributes: [] }
        }, {
          model: Role,
          as: 'activeRole',
          attributes: ['id', 'name', 'displayName', 'permissions']
        }]
      });
    } else {
      // Fallback or alternative lookup
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Verify OTP
    if (!verifyOtp(otp, user.otpHash) || user.otpExpires < Date.now()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    // Clear OTP and verify
    user.otpHash = null;
    user.otpExpires = null;
    user.isEmailVerified = true;

    await user.save();

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, activeRoleId: user.activeRoleId },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({ 
      success: true, 
      message: 'OTP verified successfully', 
      token, 
      user: {
        ...user.toJSON(),
        activeRole: user.activeRole,
        roles: user.roles
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error verifying OTP' });
  }
};

exports.resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (typeof email !== 'string' || !email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const user = await User.findOne({ where: { email } });
    if (user && !user.isEmailVerified) {
      const otp = crypto.randomInt(100000, 1000000).toString();
      user.otpHash = hashOtp(otp);
      user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();
      await sendOTP(email, otp);
    }

    // Same answer either way, so this does not reveal who has an account
    res.status(200).json({ success: true, message: 'If this account needs verification, a new code has been sent' });
  } catch (error) {
    console.error('Resend OTP Error:', error);
    res.status(500).json({ success: false, message: 'Error sending OTP' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const invalid = () => res.status(400).json({ success: false, message: 'Invalid email or password' });
    if (typeof email !== 'string' || typeof password !== 'string') return invalid();

    // Find user with roles
    const user = await User.findOne({
      where: { email },
      include: [{
        model: Role,
        as: 'roles',
        attributes: ['id', 'name', 'displayName', 'permissions'],
        through: { attributes: [] }
      }, {
        model: Role,
        as: 'activeRole',
        attributes: ['id', 'name', 'displayName', 'permissions']
      }]
    });

    // Same answer for unknown email and wrong password
    if (!user?.password || !(await bcrypt.compare(password, user.password))) return invalid();

    // Only reveal verification state to someone who knows the password
    if (!user.isEmailVerified) {
      return res.status(400).json({ success: false, message: 'Email not verified' });
    }

    // Set active role if not set (first role)
    if (!user.activeRoleId && user.roles && user.roles.length > 0) {
      user.activeRoleId = user.roles[0].id;
      await user.save();
      // Reload to get activeRole populated
      await user.reload({
        include: [{
          model: Role,
          as: 'roles',
          attributes: ['id', 'name', 'displayName', 'permissions'],
          through: { attributes: [] }
        }, {
          model: Role,
          as: 'activeRole',
          attributes: ['id', 'name', 'displayName', 'permissions']
        }]
      });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, activeRoleId: user.activeRoleId },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({ 
      success: true, 
      message: 'Login successful', 
      token, 
      user: {
        ...user.toJSON(),
        activeRole: user.activeRole,
        roles: user.roles
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error logging in' });
  }
};

exports.setPassword = async (req, res) => {
  try {
    const { password } = req.body;
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }
    // req.user is a plain copy without the password; load the record
    const user = await User.findByPk(req.user.id);
    // Changing an existing password needs the old one (/update-password)
    if (user.password) {
      return res.status(400).json({ success: false, message: 'Password is already set' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();

    res.status(200).json({ success: true, message: 'Password set successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error setting password', error: error.message });
  }
};

exports.updatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (typeof oldPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters' });
    }
    const user = await User.findByPk(req.user.id);

    const isMatch = Boolean(user.password) && await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Incorrect old password' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating password', error: error.message });
  }
};
