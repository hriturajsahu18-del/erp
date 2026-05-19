// server/routes/products.js - Product Management Routes
const express = require('express');
const { roleCheck } = require('../middleware/auth');
const productController = require('../controllers/productController');

const router = express.Router();

// All routes require admin role
router.use(roleCheck('admin'));

// Get all products
router.get('/', productController.getAll);

// Get product by ID
router.get('/:id', productController.getById);

// Create new product
router.post('/', productController.create);

// Update product
router.put('/:id', productController.update);

// Delete product
router.delete('/:id', productController.delete);

module.exports = router;
