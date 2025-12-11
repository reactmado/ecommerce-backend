const Category = require('../models/Category.model');
const SubCategory = require('../models/SubCategory.model');
const { generateSlug } = require('../utils/helper');

exports.getAllCategories = async (query) => {
  const { page = 1, limit = 10, isActive, isDeleted = false } = query;

  const filter = { isDeleted };
  if (isActive !== undefined) filter.isActive = isActive;

  const skip = (page - 1) * limit;

  const categories = await Category.find(filter)
    .populate('subcategories')
    .limit(limit * 1)
    .skip(skip)
    .sort({ createdAt: -1 });

  const total = await Category.countDocuments(filter);

  return {
    categories,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    total,
  };
};

exports.getCategoryById = async (categoryId) => {
  const category = await Category.findOne({
    _id: categoryId,
    isDeleted: false,
  }).populate('subcategories');

  if (!category) {
    throw new Error('Category not found');
  }

  return category;
};

exports.getCategoryBySlug = async (slug) => {
  const category = await Category.findOne({
    slug,
    isDeleted: false,
  }).populate('subcategories');

  if (!category) {
    throw new Error('Category not found');
  }

  return category;
};

exports.createCategory = async (categoryData) => {
  const { name } = categoryData;

  const slug = generateSlug(name);

  const existingCategory = await Category.findOne({ slug, isDeleted: false });
  if (existingCategory) {
    throw new Error('Category with this name already exists');
  }

  const category = await Category.create({
    name,
    slug,
    ...categoryData,
  });

  return category;
};

exports.updateCategory = async (categoryId, updateData) => {
  const category = await Category.findOne({
    _id: categoryId,
    isDeleted: false,
  });

  if (!category) {
    throw new Error('Category not found');
  }

  if (updateData.name) {
    updateData.slug = generateSlug(updateData.name);
  }

  Object.assign(category, updateData);
  await category.save();

  return category;
};

exports.deleteCategory = async (categoryId) => {
  const category = await Category.findOne({
    _id: categoryId,
    isDeleted: false,
  });

  if (!category) {
    throw new Error('Category not found');
  }

  category.isDeleted = true;
  await category.save();

  await SubCategory.updateMany(
    { category: categoryId },
    { isDeleted: true }
  );

  return { message: 'Category deleted successfully' };
};