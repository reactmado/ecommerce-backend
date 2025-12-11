const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const testimonialController = require('../controllers/testimonial.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validation.middleware');

router.get('/approved', testimonialController.getApprovedTestimonials);

router.get('/', protect, authorize('admin'), testimonialController.getAllTestimonials);

router.post(
  '/',
  protect,
  [
    body('message').trim().notEmpty().withMessage('Message is required'),
    body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  ],
  validate,
  testimonialController.createTestimonial
);

router.put(
  '/:id/status',
  protect,
  authorize('admin'),
  [
    body('status')
      .isIn(['pending', 'approved', 'rejected'])
      .withMessage('Invalid status'),
  ],
  validate,
  testimonialController.updateTestimonialStatus
);

router.delete('/:id', protect, authorize('admin'), testimonialController.deleteTestimonial);

module.exports = router;