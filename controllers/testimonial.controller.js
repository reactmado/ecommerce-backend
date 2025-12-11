const testimonialService = require('../services/testimonial.service');
const { successResponse, errorResponse } = require('../utils/response');

exports.getAllTestimonials = async (req, res) => {
  try {
    const result = await testimonialService.getAllTestimonials(req.query);
    return successResponse(res, 200, 'Testimonials fetched successfully', result);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.getApprovedTestimonials = async (req, res) => {
  try {
    const testimonials = await testimonialService.getApprovedTestimonials();
    return successResponse(res, 200, 'Approved testimonials fetched successfully', testimonials);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.createTestimonial = async (req, res) => {
  try {
    const testimonial = await testimonialService.createTestimonial(req.user._id, req.body);
    return successResponse(res, 201, 'Testimonial submitted successfully', testimonial);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.updateTestimonialStatus = async (req, res) => {
  try {
    const testimonial = await testimonialService.updateTestimonialStatus(
      req.params.id,
      req.body.status
    );
    return successResponse(res, 200, 'Testimonial status updated successfully', testimonial);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};

exports.deleteTestimonial = async (req, res) => {
  try {
    const result = await testimonialService.deleteTestimonial(req.params.id);
    return successResponse(res, 200, result.message);
  } catch (error) {
    return errorResponse(res, 400, error.message);
  }
};