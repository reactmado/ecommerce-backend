const subCategoryService = require('../services/subCategory.service');
const { successResponse, errorResponse } = require('../utils/response');

exports.getAllSubCategories = async (req, res) => {
  try {
    const result = await subCategoryService.getAllSubCategories(req.query);
    return successResponse(res, 200, 'Subcategories fetched successfully', result);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.getSubCategoryById = async (req, res) => {
  try {
    const subcategory = await subCategoryService.getSubCategoryById(req.params.id);
    return successResponse(res, 200, 'Subcategory fetched successfully', subcategory);
  } catch (error) {
    return errorResponse(res, 404, error.message);
  }
};

exports.createSubCategory = async (req, res) => {
  try {
    const subcategory = await subCategoryService.createSubCategory(req.body);
    return successResponse(res, 201, 'Subcategory created successfully', subcategory);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.updateSubCategory = async (req, res) => {
  try {
    const subcategory = await subCategoryService.updateSubCategory(
      req.params.id,
      req.body
    );
    return successResponse(res, 200, 'Subcategory updated successfully', subcategory);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.deleteSubCategory = async (req, res) => {
  try {
    const result = await subCategoryService.deleteSubCategory(req.params.id);
    return successResponse(res, 200, result.message);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};