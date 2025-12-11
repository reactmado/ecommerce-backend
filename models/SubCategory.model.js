const mongoose = require('mongoose');

const SubCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide subcategory name'],
      trim: true,
    },
    slug: {
      type: String,
      lowercase: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Subcategory must belong to a category'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SubCategory', SubCategorySchema);