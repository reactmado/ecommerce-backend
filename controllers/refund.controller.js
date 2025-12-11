const refundService = require('../services/refund.service');
const { successResponse, errorResponse } = require('../utils/response');

exports.getAllRefunds = async (req, res) => {
  try {
    const result = await refundService.getAllRefunds(
      req.user._id,
      req.user.role,
      req.query
    );
    return successResponse(res, 200, 'Refunds fetched successfully', result);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.getRefundById = async (req, res) => {
  try {
    const refund = await refundService.getRefundById(
      req.params.id,
      req.user._id,
      req.user.role
    );
    return successResponse(res, 200, 'Refund fetched successfully', refund);
  } catch (error) {
    return errorResponse(res, 404, error.message);
  }
};

exports.createRefund = async (req, res) => {
  try {
    const refund = await refundService.createRefund(req.user._id, req.body);
    return successResponse(res, 201, 'Refund request created successfully', refund);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.updateRefundStatus = async (req, res) => {
  try {
    const refund = await refundService.updateRefundStatus(
      req.params.id,
      req.body.status
    );
    return successResponse(res, 200, 'Refund status updated successfully', refund);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.deleteRefund = async (req, res) => {
  try {
    const result = await refundService.deleteRefund(req.params.id);
    return successResponse(res, 200, result.message);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};