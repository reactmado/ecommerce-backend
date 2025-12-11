const Refund = require('../models/Refund.model');
const Order = require('../models/Order.model');
const Product = require('../models/Product.model');

exports.getAllRefunds = async (userId, userRole, query) => {
  const { page = 1, limit = 10, status, isDeleted = false } = query;

  const filter = { isDeleted };
  
  if (userRole !== 'admin') {
    filter.user = userId;
  }

  if (status) filter.status = status;

  const skip = (page - 1) * limit;

  const refunds = await Refund.find(filter)
    .populate('user', 'name email phone')
    .populate({
      path: 'order',
      populate: {
        path: 'items.product',
        select: 'name price image'
      }
    })
    .limit(limit * 1)
    .skip(skip)
    .sort({ createdAt: -1 });

  const total = await Refund.countDocuments(filter);

  return {
    refunds,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    total,
  };
};

exports.getRefundById = async (refundId, userId, userRole) => {
  const filter = { _id: refundId, isDeleted: false };
  
  if (userRole !== 'admin') {
    filter.user = userId;
  }

  const refund = await Refund.findOne(filter)
    .populate('user', 'name email phone')
    .populate({
      path: 'order',
      populate: {
        path: 'items.product',
        select: 'name price image'
      }
    });

  if (!refund) {
    throw new Error('Refund not found');
  }

  return refund;
};

exports.createRefund = async (userId, refundData) => {
  const { orderId, reason, image } = refundData;

  const order = await Order.findOne({
    _id: orderId,
    user: userId,
    isDeleted: false
  });

  if (!order) {
    throw new Error('Order not found');
  }

  if (!['delivered'].includes(order.status)) {
    throw new Error('Refund can only be requested for delivered orders');
  }

  const existingRefund = await Refund.findOne({
    order: orderId,
    isDeleted: false
  });

  if (existingRefund) {
    throw new Error('Refund request already exists for this order');
  }

  const refund = await Refund.create({
    order: orderId,
    user: userId,
    reason,
    image: image || null,
    amount: order.totalPrice,
    status: 'pending'
  });

  return refund.populate([
    { path: 'user', select: 'name email phone' },
    { 
      path: 'order',
      populate: {
        path: 'items.product',
        select: 'name price image'
      }
    }
  ]);
};

exports.updateRefundStatus = async (refundId, status) => {
  const refund = await Refund.findOne({
    _id: refundId,
    isDeleted: false,
  }).populate('order');

  if (!refund) {
    throw new Error('Refund not found');
  }

  const oldStatus = refund.status;
  refund.status = status;

  if (status === 'approved' && oldStatus !== 'approved') {
    const order = refund.order;

    if (!order) {
      throw new Error('Order not found');
    }

    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock += item.quantity;
        await product.save();
      }
    }

    order.status = 'refunded';
    await order.save();
  }

  
  await refund.save();

  return refund.populate([
    { path: 'user', select: 'name email phone' },
    { 
      path: 'order',
      populate: {
        path: 'items.product',
        select: 'name price image'
      }
    }
  ]);
};

exports.deleteRefund = async (refundId) => {
  const refund = await Refund.findOne({
    _id: refundId,
    isDeleted: false,
  });

  if (!refund) {
    throw new Error('Refund not found');
  }

  refund.isDeleted = true;
  await refund.save();

  return { message: 'Refund deleted successfully' };
};