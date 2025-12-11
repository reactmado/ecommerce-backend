const Cart = require('../models/Cart.model');
const Product = require('../models/Product.model');

exports.getCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name price image stock isActive',
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  const validItems = cart.items.filter(
    (item) => item.product && item.product.isActive
  );

  let total = 0;
  validItems.forEach((item) => {
    total += item.product.price * item.quantity;
  });

  return {
    cart: {
      items: validItems,
      user: cart.user
    },
    total
  };
};
exports.addToCart = async (userId, productId, quantity = 1) => {
  const product = await Product.findById(productId);

  if (!product || !product.isActive) throw new Error('Product not available');
  if (quantity > product.stock) throw new Error('Requested quantity exceeds available stock');

  let cart = await Cart.findOne({ user: userId });

  if (!cart) cart = await Cart.create({ user: userId, items: [] });

  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId
  );

  if (existingItem) {
    existingItem.quantity += quantity;
    if (existingItem.quantity > product.stock)
      throw new Error('Quantity exceeds available stock');
  } else {
    cart.items.push({ product: productId, quantity });
  }

  await cart.save();
  return await this.getCart(userId);
};

exports.updateQuantity = async (userId, productId, quantity) => {
  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new Error('Product not available');
  if (quantity > product.stock)
    throw new Error('Requested quantity exceeds available stock');

  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new Error('Cart not found');

  const item = cart.items.find(
    (i) => i.product.toString() === productId
  );

  if (!item) throw new Error('Item not in cart');

  item.quantity = quantity;
  await cart.save();

  return await this.getCart(userId);
};

exports.removeFromCart = async (userId, productId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new Error('Cart not found');

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productId
  );

  await cart.save();

  return await this.getCart(userId);
};

exports.clearCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new Error('Cart not found');

  cart.items = [];
  await cart.save();

  return await this.getCart(userId);
};

exports.deleteCart = async (userId) => {
  await Cart.findOneAndDelete({ user: userId });
  return { message: "Cart deleted successfully" };
};

exports.updateCartItem = async (userId, productId, quantity) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new Error('Cart not found');

  const idx = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );
  if (idx === -1) throw new Error('Product not found in cart');

  const product = await Product.findById(productId);
  if (!product) throw new Error('Product not found');
  if (quantity > product.stock) throw new Error('Insufficient stock');

  cart.items[idx].quantity = quantity;
  await cart.save();

  return await this.getCart(userId);
};
