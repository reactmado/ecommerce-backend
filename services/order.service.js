const Order = require('../models/Order.model');
const Cart = require('../models/Cart.model');
const Product = require('../models/Product.model');

exports.getAllOrders = async (userId, userRole, query) => {
  const { page = 1, limit = 10, status, isDeleted = false } = query;

  const filter = { isDeleted };
  
  if (userRole !== 'admin') {
    filter.user = userId;
  }

  if (status) filter.status = status;

  const skip = (page - 1) * limit;

  const orders = await Order.find(filter)
    .populate('user', 'name email phone')
    .populate('items.product', 'name price image')
    .limit(limit * 1)
    .skip(skip)
    .sort({ createdAt: -1 });

  const total = await Order.countDocuments(filter);

  return {
    orders,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    total,
  };
};

exports.getOrderById = async (orderId, userId, userRole) => {
  const filter = { _id: orderId, isDeleted: false };
  
  if (userRole !== 'admin') {
    filter.user = userId;
  }

  const order = await Order.findOne(filter)
    .populate('user', 'name email phone')
    .populate('items.product', 'name price image');

  if (!order) {
    throw new Error('Order not found');
  }

  return order;
};

exports.createOrder = async (userId, orderData) => {
  const { address, phone } = orderData;

  if (!address || !address.street || !address.city || !address.country) {
    throw new Error('Complete address is required');
  }

  if (!phone) {
    throw new Error('Phone number is required');
  }

  const cart = await Cart.findOne({ user: userId }).populate('items.product');

  if (!cart || !cart.items || cart.items.length === 0) {
    throw new Error('Cart is empty');
  }

  const orderItems = [];
  let totalPrice = 0;

  for (const item of cart.items) {
    const product = item.product;

    if (!product) {
      throw new Error('Product not found in cart');
    }

    if (!product.isActive || product.isDeleted) {
      throw new Error(`Product "${product.name}" is no longer available`);
    }

    if (product.stock < item.quantity) {
      throw new Error(`Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}`);
    }

    orderItems.push({
      product: product._id,
      priceAtPurchase: product.price,
      quantity: item.quantity,
    });

    totalPrice += product.price * item.quantity;

    product.stock -= item.quantity;
    await product.save();
  }

  const order = await Order.create({
    user: userId,
    items: orderItems,
    totalPrice,
    address: {
      street: address.street,
      city: address.city,
      state: address.state || '',
      zipCode: address.zipCode || '',
      country: address.country
    },
    phone,
    status: 'pending',
    paymentMethod: 'cod'
  });

  cart.items = [];
  await cart.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.product', 'name price image');

  return populatedOrder;
};

exports.updateOrderStatus = async (orderId, status) => {
  const order = await Order.findOne({
    _id: orderId,
    isDeleted: false,
  });

  if (!order) {
    throw new Error('Order not found');
  }

  if (status === 'delivered' && order.status !== 'delivered') {
    order.deliveredAt = new Date();
  }

  if (status === 'cancelled' && order.status !== 'cancelled') {
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock += item.quantity;
        await product.save();
      }
    }
    order.isCancelled = true;
  }

  order.status = status;
  await order.save();

  return order.populate('items.product', 'name price image');
};

exports.cancelOrder = async (orderId, userId, userRole) => {
  const filter = { _id: orderId, isDeleted: false };
  
  if (userRole !== 'admin') {
    filter.user = userId;
  }

  const order = await Order.findOne(filter);

  if (!order) {
    throw new Error('Order not found');
  }

  if (!['pending', 'processing'].includes(order.status)) {
    throw new Error('Cannot cancel order after it has been shipped');
  }

  for (const item of order.items) {
    const product = await Product.findById(item.product);
    if (product) {
      product.stock += item.quantity;
      await product.save();
    }
  }

  order.status = 'cancelled';
  order.isCancelled = true;
  await order.save();

  return order;
};

exports.deleteOrder = async (orderId) => {
  const order = await Order.findOne({
    _id: orderId,
    isDeleted: false,
  });

  if (!order) {
    throw new Error('Order not found');
  }

  order.isDeleted = true;
  await order.save();

  return { message: 'Order deleted successfully' };
};

exports.getOrderStatistics = async () => {
  const totalOrders = await Order.countDocuments({ isDeleted: false });
  const pendingOrders = await Order.countDocuments({ status: 'pending', isDeleted: false });
  const completedOrders = await Order.countDocuments({ status: 'delivered', isDeleted: false });
  
  const salesResult = await Order.aggregate([
    { $match: { status: { $in: ['delivered', 'shipped', 'processing'] }, isDeleted: false } },
    { $group: { _id: null, totalSales: { $sum: '$totalPrice' } } }
  ]);
  
  const totalSales = salesResult.length > 0 ? salesResult[0].totalSales : 0;

  return {
    totalOrders,
    pendingOrders,
    completedOrders,
    totalSales
  };
};