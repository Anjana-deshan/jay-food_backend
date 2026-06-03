const express    = require('express');
const router     = express.Router();
const { protect, authorise } = require('../middleware/authMiddleware');
const {
  register,
  login,
  getMe,
  createAdmin,
  seedAdmin,
} = require('../controllers/authController');

// Public
router.post('/register',    register);
router.post('/login',       login);
router.post('/seed-admin',  seedAdmin);   // self-disables after first admin exists

// Private
router.get('/me', protect, getMe);

// Admin only
router.post('/create-admin', protect, authorise('admin'), createAdmin);

module.exports = router;
