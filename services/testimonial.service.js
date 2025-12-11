const Testimonial = require('../models/Testimonial.model');

exports.getAllTestimonials = async (query) => {
  const { page = 1, limit = 10, status, isDeleted = false } = query;

  const filter = { isDeleted };
  if (status) filter.status = status;

  const skip = (page - 1) * limit;

  const testimonials = await Testimonial.find(filter)
    .populate('user', 'name email')
    .limit(limit * 1)
    .skip(skip)
    .sort({ createdAt: -1 });

  const total = await Testimonial.countDocuments(filter);

  return {
    testimonials,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    total,
  };
};

exports.getApprovedTestimonials = async () => {
  const testimonials = await Testimonial.find({
    status: 'approved',
    isDeleted: false,
  })
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .limit(10);

  return testimonials;
};

exports.createTestimonial = async (userId, testimonialData) => {
  const { message, rating } = testimonialData;

  const testimonial = await Testimonial.create({
    user: userId,
    message,
    rating: rating || 5,
    status: 'pending',
  });

  return testimonial.populate('user', 'name email');
};

exports.updateTestimonialStatus = async (testimonialId, status) => {
  const testimonial = await Testimonial.findOne({
    _id: testimonialId,
    isDeleted: false,
  });

  if (!testimonial) {
    throw new Error('Testimonial not found');
  }

  testimonial.status = status;
  await testimonial.save();

  return testimonial.populate('user', 'name email');
};

exports.deleteTestimonial = async (testimonialId) => {
  const testimonial = await Testimonial.findOne({
    _id: testimonialId,
    isDeleted: false,
  });

  if (!testimonial) {
    throw new Error('Testimonial not found');
  }

  testimonial.isDeleted = true;
  await testimonial.save();

  return { message: 'Testimonial deleted successfully' };
};