const productService = require('../services/product.service');
const { successResponse, errorResponse } = require('../utils/response');

exports.getAllProducts = async (req, res) => {
  try {
    const result = await productService.getAllProducts(req.query);
    return successResponse(res, 200, 'Products fetched successfully', result);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await productService.getProductById(req.params.id);
    return successResponse(res, 200, 'Product fetched successfully', product);
  } catch (error) {
    return errorResponse(res, 404, error.message);
  }
};

exports.getProductBySlug = async (req, res) => {
  try {
    const product = await productService.getProductBySlug(req.params.slug);
    return successResponse(res, 200, 'Product fetched successfully', product);
  } catch (error) {
    return errorResponse(res, 404, error.message);
  }
};

exports.createProduct = async (req, res) => {
  try {
    const product = await productService.createProduct(req.body);
    return successResponse(res, 201, 'Product created successfully', product);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);
    return successResponse(res, 200, 'Product updated successfully', product);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const result = await productService.deleteProduct(req.params.id);
    return successResponse(res, 200, result.message);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};