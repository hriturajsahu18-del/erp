// server/routes/users.js - User Management Routes
const express = require('express');
const { roleCheck } = require('../middleware/auth');
const userController = require('../controllers/userController');

const router = express.Router();

// All routes require admin role
router.use(roleCheck('admin'));

// Get all users with optional role filter
router.get('/', userController.getAll);

// Get user by ID
router.get('/:id', userController.getById);

// Create new user
router.post('/', userController.create);

// Update user
router.put('/:id', userController.update);

// Delete user
router.delete('/:id', userController.delete);

module.exports = router;
