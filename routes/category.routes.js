const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const categoryController = require('../controllers/category.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validation.middleware');

const categoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
];

router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);
router.get('/slug/:slug', categoryController.getCategoryBySlug);
router.post(
  '/',
  protect,
  authorize('admin'),
  categoryValidation,
  validate,
  categoryController.createCategory
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  categoryValidation,
  validate,
  categoryController.updateCategory
);
router.delete('/:id', protect, authorize('admin'), categoryController.deleteCategory);

module.exports = router;