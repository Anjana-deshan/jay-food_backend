const express  = require('express');
const cors     = require('cors');
const path     = require('path');
const mongoose = require('mongoose');
const MenuItem = require('./models/MenuItem');
const Category = require('./models/Category');
require('dotenv').config();

const { protect, authorise } = require('./middleware/authMiddleware');

const app = express();
app.use(cors());
app.use(express.json());

// ── Serve uploaded images as static files ─────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── DB Connection ─────────────────────────────────────────────────────────────
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};
connectDB();

// ── Routes ────────────────────────────────────────────────────────────────────

// Auth (public + protected)
app.use('/api/auth', require('./routes/authRoutes'));

// Admin — every route under /api/admin requires a valid admin JWT
app.use('/api/admin', protect, authorise('admin'), require('./routes/adminRoutes'));

// Public menu routes
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/menu', async (req, res) => {
  try {
    const items = await MenuItem.find({ isAvailable: true }).populate('category', 'name');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
