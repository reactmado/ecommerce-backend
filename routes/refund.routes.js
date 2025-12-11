const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const refundController = require('../controllers/refund.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validation.middleware');

router.get('/', protect, refundController.getAllRefunds);
router.get('/:id', protect, refundController.getRefundById);
router.post(
  '/',
  protect,
  [
    body('orderId').notEmpty().withMessage('Order ID is required'),
    body('reason').trim().notEmpty().withMessage('Reason is required'),
    body('image').optional().isString().withMessage('Image must be a string (base64 or URL)'),
  ],
  validate,
  refundController.createRefund
);
router.put(
  '/:id/status',
  protect,
  authorize('admin'),
  [
    body('status')
      .isIn(['pending', 'approved', 'rejected', 'processed'])
      .withMessage('Invalid status'),
  ],
  validate,
  refundController.updateRefundStatus
);
router.delete('/:id', protect, authorize('admin'), refundController.deleteRefund);

module.exports = router;