// server/routes/invoices.js - Invoice Routes
const express = require('express');
const router = express.Router();
const { verifyAdmin } = require('../middleware/auth');
const {
  getAllInvoices,
  getInvoice,
  createInvoice,
  updatePaymentStatus,
  generateInvoicePDF,
  deleteInvoice,
} = require('../controllers/invoiceController');

/**
 * GET /api/invoices
 * Get all invoices (with filtering and pagination)
 */
router.get('/', getAllInvoices);

/**
 * GET /api/invoices/:id
 * Get invoice by ID with line items
 */
router.get('/:id', getInvoice);

/**
 * POST /api/invoices
 * Create new invoice with line items (admin only)
 */
router.post('/', verifyAdmin, createInvoice);

/**
 * PUT /api/invoices/:id/payment-status
 * Update invoice payment status (admin only)
 */
router.put('/:id/payment-status', verifyAdmin, updatePaymentStatus);

/**
 * GET /api/invoices/:id/pdf
 * Generate and download invoice PDF
 */
router.get('/:id/pdf', generateInvoicePDF);

/**
 * DELETE /api/invoices/:id
 * Delete invoice (admin only, only if unpaid)
 */
router.delete('/:id', verifyAdmin, deleteInvoice);

module.exports = router;
