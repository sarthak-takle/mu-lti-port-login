const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');

// Helper to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

// @desc    Register a new user (for setup purposes)
// @route   POST /api/auth/register
const register = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Please provide email and password' });

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    user = await User.create({ email, password });
    res.status(201).json({ message: 'User created' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Login & generate token
// @route   POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Please provide email and password' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    // Generate Token
    const token = generateToken(user._id);

    // Save session in DB
    await Session.create({ userId: user._id, token });

    res.json({
      _id: user._id,
      email: user.email,
      token
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Logout user (removes ALL sessions to invalidate across ports)
// @route   POST /api/auth/logout
const logout = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Not authorized' });

    // Remove all sessions for this user from DB to logout across all tabs/ports
    await Session.deleteMany({ userId: req.user._id });

    // Emit socket event to force logout on all connected clients for this user
    req.io.to(req.user._id.toString()).emit('force_logout');

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get user profile/validate token
// @route   GET /api/auth/me
const getMe = async (req, res) => {
  res.json({
    _id: req.user._id,
    email: req.user.email
  });
};

module.exports = { register, login, logout, getMe };
