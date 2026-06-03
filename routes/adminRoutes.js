const express  = require('express');
const router   = express.Router();
const upload   = require('../middleware/uploadMiddleware');
const { createCategory, getCategories, createMenuItem, getMenuItems } = require('../controllers/adminController');

// Category Routes
router.route('/categories')
  .post(createCategory)
  .get(getCategories);

// Menu Item Routes
// upload.single('image') parses the multipart form and attaches req.file
router.route('/menu')
  .post(upload.single('image'), createMenuItem)
  .get(getMenuItems);

module.exports = router;