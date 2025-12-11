const categoryService = require('../services/category.service');
const { successResponse, errorResponse } = require('../utils/response');

exports.getAllCategories = async (req, res) => {
  try {
    const result = await categoryService.getAllCategories(req.query);
    return successResponse(res, 200, 'Categories fetched successfully', result);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const category = await categoryService.getCategoryById(req.params.id);
    return successResponse(res, 200, 'Category fetched successfully', category);
  } catch (error) {
    return errorResponse(res, 404, error.message);
  }
};

exports.getCategoryBySlug = async (req, res) => {
  try {
    const category = await categoryService.getCategoryBySlug(req.params.slug);
    return successResponse(res, 200, 'Category fetched successfully', category);
  } catch (error) {
    return errorResponse(res, 404, error.message);
  }
};

exports.createCategory = async (req, res) => {
  try {
    const category = await categoryService.createCategory(req.body);
    return successResponse(res, 201, 'Category created successfully', category);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const category = await categoryService.updateCategory(req.params.id, req.body);
    return successResponse(res, 200, 'Category updated successfully', category);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const result = await categoryService.deleteCategory(req.params.id);
    return successResponse(res, 200, result.message);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};