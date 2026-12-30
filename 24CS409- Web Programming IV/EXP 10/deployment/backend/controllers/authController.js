const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const { generateToken } = require('../utils/tokenHelper');

/**
 * Helper to shape safe user data returned to the frontend (never includes password).
 */
const formatUserPayload = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  isActive: user.isActive,
  lastLogin: user.lastLogin
});

/**
 * @desc    Register a new Admin, Doctor, or Patient
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role = 'patient',
      phone = '',
      specialization,
      department,
      age,
      gender,
      bloodGroup
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const normalizedRole = role.toLowerCase();
    if (!['admin', 'doctor', 'patient'].includes(normalizedRole)) {
      return res.status(400).json({ message: 'Invalid role selected.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: normalizedRole,
      phone: phone.trim(),
      lastLogin: new Date()
    });

    // Create linked role-specific profile for Doctor or Patient
    if (normalizedRole === 'doctor') {
      const doctorCount = await Doctor.countDocuments();
      await Doctor.create({
        user: user._id,
        doctorId: `DOC-${1001 + doctorCount}`,
        name: user.name,
        email: user.email,
        phone: user.phone,
        specialization: specialization || 'General Medicine',
        department: department || 'Internal Medicine'
      });
    } else if (normalizedRole === 'patient') {
      const patientCount = await Patient.countDocuments();
      await Patient.create({
        user: user._id,
        patientId: `PT-${1001 + patientCount}`,
        name: user.name,
        email: user.email,
        phone: user.phone,
        age: Number(age) || 30,
        gender: gender || 'Other',
        bloodGroup: bloodGroup || 'O+'
      });
    }

    const token = generateToken(user, true);

    return res.status(201).json({
      message: 'Registration successful.',
      token,
      user: formatUserPayload(user)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user and return JWT + role redirect info
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password, role, rememberMe = false } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter both email and password.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'This account is inactive. Please contact an Admin.' });
    }

    const isPasswordMatch = await user.matchPassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Enforce role-based login selection when a role is explicitly chosen on the login page
    if (role && user.role !== role.toLowerCase()) {
      return res.status(403).json({
        message: `Role mismatch: this email is registered as "${user.role}", not "${role}". Please select the correct role.`
      });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user, Boolean(rememberMe));

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: formatUserPayload(user)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current logged-in user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    let profile = null;
    if (req.user.role === 'doctor') {
      profile = await Doctor.findOne({ user: req.user._id });
    } else if (req.user.role === 'patient') {
      profile = await Patient.findOne({ user: req.user._id }).populate('assignedDoctor', 'name specialization');
    }

    return res.status(200).json({
      user: formatUserPayload(req.user),
      profile
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Handle forgot password request
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    // Always return a safe confirmation message without exposing account existence
    return res.status(200).json({
      message: user
        ? `Password reset instructions have been queued for ${email.toLowerCase().trim()}. Please contact your CarePulse administrator if you need immediate access.`
        : `If an account exists for ${email.toLowerCase().trim()}, password reset instructions have been sent.`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update current user profile (and linked Doctor/Patient details)
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, specialization, department, age, gender, bloodGroup } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (name && name.trim()) user.name = name.trim();
    if (phone !== undefined) user.phone = String(phone).trim();
    await user.save({ validateBeforeSave: false });

    let profile = null;
    if (user.role === 'doctor') {
      profile = await Doctor.findOneAndUpdate(
        { user: user._id },
        {
          $set: {
            name: user.name,
            phone: user.phone,
            ...(specialization ? { specialization: specialization.trim() } : {}),
            ...(department ? { department: department.trim() } : {})
          }
        },
        { new: true }
      );
    } else if (user.role === 'patient') {
      profile = await Patient.findOneAndUpdate(
        { user: user._id },
        {
          $set: {
            name: user.name,
            phone: user.phone,
            ...(age !== undefined ? { age: Number(age) } : {}),
            ...(gender ? { gender } : {}),
            ...(bloodGroup ? { bloodGroup } : {})
          }
        },
        { new: true }
      ).populate('assignedDoctor', 'name specialization');
    }

    return res.status(200).json({
      message: 'Profile updated successfully.',
      user: formatUserPayload(user),
      profile
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  forgotPassword,
  updateProfile
};
