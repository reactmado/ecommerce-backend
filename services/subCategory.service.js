const SubCategory = require('../models/SubCategory.model');
const Category = require('../models/Category.model');
const { generateSlug } = require('../utils/helper');

exports.getAllSubCategories = async (query) => {
  const { page = 1, limit = 10, categoryId, isActive, isDeleted = false } = query;

  const filter = { isDeleted };
  if (categoryId) filter.category = categoryId;
  if (isActive !== undefined) filter.isActive = isActive;

  const skip = (page - 1) * limit;

  const subcategories = await SubCategory.find(filter)
    .populate('category', 'name slug')
    .limit(limit * 1)
    .skip(skip)
    .sort({ createdAt: -1 });

  const total = await SubCategory.countDocuments(filter);

  return {
    subcategories,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    total,
  };
};

exports.getSubCategoryById = async (subCategoryId) => {
  const subcategory = await SubCategory.findOne({
    _id: subCategoryId,
    isDeleted: false,
  }).populate('category', 'name slug');

  if (!subcategory) {
    throw new Error('Subcategory not found');
  }

  return subcategory;
};

exports.createSubCategory = async (subCategoryData) => {
  const { name, category } = subCategoryData;

  const categoryExists = await Category.findOne({
    _id: category,
    isDeleted: false,
  });

  if (!categoryExists) {
    throw new Error('Category not found');
  }

  const slug = generateSlug(name);

  const subcategory = await SubCategory.create({
    name,
    slug,
    category,
    ...subCategoryData,
  });

  return subcategory.populate('category', 'name slug');
};

exports.updateSubCategory = async (subCategoryId, updateData) => {
  const subcategory = await SubCategory.findOne({
    _id: subCategoryId,
    isDeleted: false,
  });

  if (!subcategory) {
    throw new Error('Subcategory not found');
  }

  if (updateData.category) {
    const categoryExists = await Category.findOne({
      _id: updateData.category,
      isDeleted: false,
    });
    if (!categoryExists) {
      throw new Error('Category not found');
    }
  }

  if (updateData.name) {
    updateData.slug = generateSlug(updateData.name);
  }

  Object.assign(subcategory, updateData);
  await subcategory.save();

  return subcategory.populate('category', 'name slug');
};

exports.deleteSubCategory = async (subCategoryId) => {
  const subcategory = await SubCategory.findOne({
    _id: subCategoryId,
    isDeleted: false,
  });

  if (!subcategory) {
    throw new Error('Subcategory not found');
  }

  subcategory.isDeleted = true;
  await subcategory.save();

  return { message: 'Subcategory deleted successfully' };
};