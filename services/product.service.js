const Product = require('../models/Product.model');
const Category = require('../models/Category.model');
const SubCategory = require('../models/SubCategory.model');
const { generateSlug } = require('../utils/helper');

exports.getAllProducts = async (query) => {
  const {
    page = 1,
    limit = 10,
    categoryId,
    subCategoryId,
    isActive,
    isBestSeller,
    isNewArrival,
    isDeleted = false,
    minPrice,
    maxPrice,
    search,
  } = query;

  const filter = { isDeleted };
  
  if (categoryId) filter.category = categoryId;
  if (subCategoryId) filter.subCategory = subCategoryId;
  if (isActive !== undefined) filter.isActive = isActive;
  if (isBestSeller !== undefined) filter.isBestSeller = isBestSeller;
  if (isNewArrival !== undefined) filter.isNewArrival = isNewArrival;
  
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = minPrice;
    if (maxPrice) filter.price.$lte = maxPrice;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;

  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .populate('subCategory', 'name slug')
    .limit(limit * 1)
    .skip(skip)
    .sort({ createdAt: -1 });

  const total = await Product.countDocuments(filter);

  return {
    products,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    total,
  };
};

exports.getProductById = async (productId) => {
  const product = await Product.findOne({
    _id: productId,
    isDeleted: false,
  })
    .populate('category', 'name slug')
    .populate('subCategory', 'name slug');

  if (!product) {
    throw new Error('Product not found');
  }

  return product;
};

exports.getProductBySlug = async (slug) => {
  const product = await Product.findOne({
    slug,
    isDeleted: false,
  })
    .populate('category', 'name slug')
    .populate('subCategory', 'name slug');

  if (!product) {
    throw new Error('Product not found');
  }

  return product;
};

exports.createProduct = async (productData) => {
  const { name, category, subCategory } = productData;

  const categoryExists = await Category.findOne({
    _id: category,
    isDeleted: false,
  });
  if (!categoryExists) {
    throw new Error('Category not found');
  }

  const subCategoryExists = await SubCategory.findOne({
    _id: subCategory,
    category,
    isDeleted: false,
  });
  if (!subCategoryExists) {
    throw new Error('Subcategory not found or does not belong to this category');
  }

  const slug = generateSlug(name);

  const product = await Product.create({
    name,
    slug,
    ...productData,
  });

  return product.populate('category subCategory');
};

exports.updateProduct = async (productId, updateData) => {
  const product = await Product.findOne({
    _id: productId,
    isDeleted: false,
  });

  if (!product) {
    throw new Error('Product not found');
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

  if (updateData.subCategory) {
    const categoryId = updateData.category || product.category;
    const subCategoryExists = await SubCategory.findOne({
      _id: updateData.subCategory,
      category: categoryId,
      isDeleted: false,
    });
    if (!subCategoryExists) {
      throw new Error('Subcategory not found or does not belong to this category');
    }
  }

  if (updateData.name) {
    updateData.slug = generateSlug(updateData.name);
  }

  Object.assign(product, updateData);
  await product.save();

  return product.populate('category subCategory');
};

exports.deleteProduct = async (productId) => {
  const product = await Product.findOne({
    _id: productId,
    isDeleted: false,
  });

  if (!product) {
    throw new Error('Product not found');
  }

  product.isDeleted = true;
  await product.save();

  return { message: 'Product deleted successfully' };
};