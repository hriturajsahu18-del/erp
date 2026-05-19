// server/routes/customers.js - Customer Routes
const express = require('express');
const router = express.Router();
const { verifyAdmin } = require('../middleware/auth');
const {
  getAllCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} = require('../controllers/customerController');

/**
 * GET /api/customers
 * Get all customers (with pagination and search)
 */
router.get('/', getAllCustomers);

/**
 * GET /api/customers/:id
 * Get customer by ID
 */
router.get('/:id', getCustomer);

/**
 * POST /api/customers
 * Create new customer (admin only)
 */
router.post('/', verifyAdmin, createCustomer);

/**
 * PUT /api/customers/:id
 * Update customer (admin only)
 */
router.put('/:id', verifyAdmin, updateCustomer);

/**
 * DELETE /api/customers/:id
 * Delete customer (admin only)
 */
router.delete('/:id', verifyAdmin, deleteCustomer);

module.exports = router;
