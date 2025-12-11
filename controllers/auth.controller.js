const authService = require('../services/auth.service');
const { successResponse, errorResponse } = require('../utils/response');

exports.register = async (req, res) => {
  try {
    const result = await authService.register(req.body);
    return successResponse(res, 201, 'User registered successfully', result);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    return successResponse(res, 200, 'Login successful', result);
  } catch (error) {
    return errorResponse(res, 401, error.message);
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await authService.getProfile(req.user._id);
    return successResponse(res, 200, 'Profile fetched successfully', user);
  } catch (error) {
    return errorResponse(res, 404, error.message);
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const user = await authService.updateProfile(req.user._id, req.body);
    return successResponse(res, 200, 'Profile updated successfully', user);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const result = await authService.getAllUsers(req.query);
    return successResponse(res, 200, 'Users fetched successfully', result);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};
exports.addAddress = async (req, res) => {
  try {
    const user = await authService.addAddress(req.user._id, req.body);
    return successResponse(res, 200, 'Address added successfully', user);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.updateAddress = async (req, res) => {
  try {
    const user = await authService.updateAddress(req.user._id, req.params.addressId, req.body);
    return successResponse(res, 200, 'Address updated successfully', user);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.deleteAddress = async (req, res) => {
  try {
    const user = await authService.deleteAddress(req.user._id, req.params.addressId);
    return successResponse(res, 200, 'Address deleted successfully', user);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.setDefaultAddress = async (req, res) => {
  try {
    const user = await authService.setDefaultAddress(req.user._id, req.params.addressId);
    return successResponse(res, 200, 'Default address updated successfully', user);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.toggleBlockUser = async (req, res) => {
  try {
    const user = await authService.toggleBlockUser(req.params.id);
    return successResponse(
      res,
      200,
      `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`,
      user
    );
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};