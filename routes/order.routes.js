const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const orderController = require('../controllers/order.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validation.middleware');


router.get('/', protect, orderController.getAllOrders);

router.get('/statistics', protect, authorize('admin'), orderController.getOrderStatistics);


router.get('/:id', protect, orderController.getOrderById);


router.post(
  '/',
  protect,
  [
    body('address').notEmpty().withMessage('Address is required'),
    body('phone').notEmpty().withMessage('Phone is required'),
  ],
  validate,
  orderController.createOrder
);


router.put(
  '/:id/status',
  protect,
  authorize('admin'),
  [
    body('status')
      .isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'delayed', 'refunded'])
      .withMessage('Invalid status'),
  ],
  validate,
  orderController.updateOrderStatus
);


router.put('/:id/cancel', protect, orderController.cancelOrder);


router.delete('/:id', protect, authorize('admin'), orderController.deleteOrder);

module.exports = router;