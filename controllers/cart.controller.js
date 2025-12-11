const cartService = require('../services/cart.service');
const { successResponse, errorResponse } = require('../utils/response');

exports.getCart = async (req, res) => {
  try {
    const result = await cartService.getCart(req.user._id);
    return successResponse(res, 200, 'Cart fetched successfully', result);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const cart = await cartService.addToCart(req.user._id, productId, quantity);
    return successResponse(res, 200, 'Item added to cart', cart);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const cart = await cartService.updateCartItem(
      req.user._id,
      req.params.productId,
      req.body.quantity
    );
    return successResponse(res, 200, 'Cart updated successfully', cart);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const cart = await cartService.removeFromCart(
      req.user._id,
      req.params.productId
    );
    return successResponse(res, 200, 'Item removed from cart', cart);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};


exports.clearCart = async (req, res) => {
  try {
    const cart = await cartService.clearCart(req.user._id);
    return successResponse(res, 200, 'Cart cleared successfully', cart);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};