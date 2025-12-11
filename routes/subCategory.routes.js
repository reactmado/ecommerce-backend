const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const subCategoryController = require('../controllers/subCategory.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validation.middleware');

const subCategoryValidation = [
  body('name').trim().notEmpty().withMessage('Subcategory name is required'),
  body('category').notEmpty().withMessage('Category is required'),
];

router.get('/', subCategoryController.getAllSubCategories);
router.get('/:id', subCategoryController.getSubCategoryById);
router.post(
  '/',
  protect,
  authorize('admin'),
  subCategoryValidation,
  validate,
  subCategoryController.createSubCategory
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  subCategoryValidation,
  validate,
  subCategoryController.updateSubCategory
);
router.delete('/:id', protect, authorize('admin'), subCategoryController.deleteSubCategory);

module.exports = router;