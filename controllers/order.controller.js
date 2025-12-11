const orderService = require('../services/order.service');
const { successResponse, errorResponse } = require('../utils/response');

exports.getAllOrders = async (req, res) => {
  try {
    const result = await orderService.getAllOrders(
      req.user._id,
      req.user.role,
      req.query
    );
    return successResponse(res, 200, 'Orders fetched successfully', result);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await orderService.getOrderById(
      req.params.id,
      req.user._id,
      req.user.role
    );
    return successResponse(res, 200, 'Order fetched successfully', order);
  } catch (error) {
    return errorResponse(res, 404, error.message);
  }
};

exports.createOrder = async (req, res) => {
  try {
    const order = await orderService.createOrder(req.user._id, req.body);
    return successResponse(res, 201, 'Order created successfully', order);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
    return successResponse(res, 200, 'Order status updated successfully', order);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await orderService.cancelOrder(
      req.params.id,
      req.user._id,
      req.user.role
    );
    return successResponse(res, 200, 'Order cancelled successfully', order);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.deleteOrder = async (req, res) => {
  try {
    const result = await orderService.deleteOrder(req.params.id);
    return successResponse(res, 200, result.message);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.getOrderStatistics = async (req, res) => {
  try {
    const stats = await orderService.getOrderStatistics();
    return successResponse(res, 200, 'Statistics fetched successfully', stats);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};