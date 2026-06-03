const Category = require('../models/Category');
const MenuItem = require('../models/MenuItem');

// @desc    Create a new category
// @route   POST /api/admin/categories
const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    
    // Check if category already exists
    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const category = await Category.create({ name, description });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all categories (needed for the frontend dropdown)
// @route   GET /api/admin/categories
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true });
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all menu items
// @route   GET /api/admin/menu
const getMenuItems = async (req, res) => {
  try {
    const items = await MenuItem.find().populate('category', 'name').sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new menu item  (multipart/form-data with image file)
// @route   POST /api/admin/menu
const createMenuItem = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an image for this menu item.' });
    }

    const { name, category, price, description } = req.body;

    // Build a publicly accessible URL path for the image
    const imageUrl = `/uploads/${req.file.filename}`;

    const menuItem = await MenuItem.create({
      name,
      category,
      price:    Number(price),
      description,
      imageUrl,
    });

    res.status(201).json(menuItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCategory,
  getCategories,
  createMenuItem,
  getMenuItems
};