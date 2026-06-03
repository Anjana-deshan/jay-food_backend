const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a category name'],
    unique: true, // Prevents duplicate categories like two "Kottu" entries
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  slug: {
    type: String,
    unique: true,
    // A slug is a URL-friendly version of the name (e.g., "Rice & Curry" -> "rice-and-curry")
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot be more than 200 characters'],
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
    // Allows hiding a category completely (and all its items) without deleting it
  }
}, {
  timestamps: true
});

// Optional: Mongoose middleware to auto-create a slug from the name before saving
// We remove the 'next' callback entirely for modern Mongoose compatibility
categorySchema.pre('save', function() {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  }
});

module.exports = mongoose.model('Category', categorySchema);