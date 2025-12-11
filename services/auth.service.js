const User = require('../models/User.model');
const Cart = require('../models/Cart.model');
const Product = require('../models/Product.model');

exports.register = async (userData) => {
  const { name, email, password, phone, role, guestCart } = userData;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error('User already exists with this email');
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: role || 'user',
  });

  if (guestCart && Array.isArray(guestCart) && guestCart.length > 0) {
    let cart = await Cart.findOne({ user: user._id });
    
    if (!cart) {
      cart = await Cart.create({ user: user._id, items: [] });
    }

    for (const item of guestCart) {
      const productId = item.product._id || item.product;
      const quantity = item.quantity || 1;

      const product = await Product.findById(productId);
      if (!product || !product.isActive) continue;

      const existingItem = cart.items.find(
        (cartItem) => cartItem.product.toString() === productId
      );

      if (existingItem) {
        existingItem.quantity += quantity;
        if (existingItem.quantity > product.stock) {
          existingItem.quantity = product.stock;
        }
      } else {
        if (quantity <= product.stock) {
          cart.items.push({ product: productId, quantity });
        }
      }
    }

    await cart.save();
  }

  const token = user.getSignedJwtToken();

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  };
};

exports.login = async (email, password) => {
  if (!email || !password) {
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new Error('Invalid credentials');
  }

  if (user.isBlocked) {
    throw new Error('Your account has been blocked. Contact support.');
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  const token = user.getSignedJwtToken();

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  };
};

exports.getProfile = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

exports.getAllUsers = async (query) => {
  const { page = 1, limit = 10, role, isBlocked, phone } = query;
  
  const filter = {};
  if (role) filter.role = role;
  if (isBlocked !== undefined) filter.isBlocked = isBlocked;
  if (phone) filter.phone = { $regex: phone, $options: 'i' };

  const skip = (page - 1) * limit;

  const users = await User.find(filter)
    .select('-password')
    .limit(limit * 1)
    .skip(skip)
    .sort({ createdAt: -1 });

  const total = await User.countDocuments(filter);

  return {
    users,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    total,
  };
};

exports.toggleBlockUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error('User not found');
  }

  user.isBlocked = !user.isBlocked;
  await user.save();

  return user;
};

exports.updateProfile = async (userId, updateData) => {
  const allowedFields = ['name', 'email', 'phone'];
  const updatePayload = {};

  allowedFields.forEach(field => {
    if (updateData[field]) updatePayload[field] = updateData[field];
  });

  const user = await User.findByIdAndUpdate(
    userId,
    updatePayload,
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

exports.addAddress = async (userId, addressData) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  if (user.addresses.length === 0 || addressData.isDefault) {
    user.addresses.forEach(addr => addr.isDefault = false);
    addressData.isDefault = true;
  }

  user.addresses.push(addressData);
  await user.save();
  return user;
};

exports.updateAddress = async (userId, addressId, addressData) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  const address = user.addresses.id(addressId);
  if (!address) {
    throw new Error('Address not found');
  }

  if (addressData.isDefault) {
    user.addresses.forEach(addr => addr.isDefault = false);
  }

  Object.assign(address, addressData);
  await user.save();
  return user;
};

exports.deleteAddress = async (userId, addressId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  const addressIndex = user.addresses.findIndex(
    addr => addr._id.toString() === addressId
  );
  
  if (addressIndex === -1) {
    throw new Error('Address not found');
  }

  const wasDefault = user.addresses[addressIndex].isDefault;
  
  user.addresses.splice(addressIndex, 1);

  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  return user;
};