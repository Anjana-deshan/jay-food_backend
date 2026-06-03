const User          = require('../models/User');
const generateToken = require('../utils/generateToken');

// ── Helper: send token response ───────────────────────────────────────────────
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id, user.role);

  res.status(statusCode).json({
    token,
    user: {
      id:    user._id,
      name:  user.name,
      email: user.email,
      role:  user.role,
    },
  });
};

// ── @desc  Register a new user (customer by default)
// ── @route POST /api/auth/register
// ── @access Public
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    // Prevent self-promotion to admin via public registration
    const safeRole = role === 'admin' ? 'customer' : (role || 'customer');

    const user = await User.create({ name, email, password, role: safeRole });
    sendTokenResponse(user, 201, res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── @desc  Login
// ── @route POST /api/auth/login
// ── @access Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password.' });
    }

    // Explicitly select password (it is excluded by default)
    const user = await User.findOne({ email }).select('+password');

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── @desc  Get current logged-in user profile
// ── @route GET /api/auth/me
// ── @access Private
const getMe = async (req, res) => {
  res.json({
    id:    req.user._id,
    name:  req.user.name,
    email: req.user.email,
    role:  req.user.role,
  });
};

// ── @desc  Create an admin account (only callable by existing admin)
// ── @route POST /api/auth/create-admin
// ── @access Private/Admin
const createAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({ name, email, password, role: 'admin' });
    sendTokenResponse(user, 201, res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── @desc  Seed first admin (only works when zero admins exist in DB)
// ── @route POST /api/auth/seed-admin
// ── @access Public — but self-disables after first use
const seedAdmin = async (req, res) => {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount > 0) {
      return res.status(403).json({ message: 'Admin already exists. This endpoint is disabled.' });
    }

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required.' });
    }

    const user = await User.create({ name, email, password, role: 'admin' });
    sendTokenResponse(user, 201, res);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { register, login, getMe, createAdmin, seedAdmin };
