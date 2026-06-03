const jwt  = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect — verifies Bearer JWT and attaches req.user
 */
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorised. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Attach user without password field
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user || !req.user.isActive) {
      return res.status(401).json({ message: 'Not authorised. User not found or inactive.' });
    }

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorised. Token invalid or expired.' });
  }
};

/**
 * authorise(...roles) — restricts access to specific roles
 * Usage: router.get('/secret', protect, authorise('admin'), handler)
 */
const authorise = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      message: `Access denied. Required role: ${roles.join(' or ')}.`,
    });
  }
  next();
};

module.exports = { protect, authorise };
