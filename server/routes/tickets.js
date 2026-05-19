// server/routes/tickets.js - Ticket Routes
const express = require('express');
const router = express.Router();
const { verifyAdmin, verifyTechnician } = require('../middleware/auth');
const {
  getAllTickets,
  getTicket,
  createTicket,
  updateTicketStatus,
  assignTicket,
  addTechnicalNotes,
  deleteTicket,
} = require('../controllers/ticketController');

/**
 * GET /api/tickets
 * Get all tickets (with filtering, pagination, role-based access)
 */
router.get('/', getAllTickets);

/**
 * GET /api/tickets/:id
 * Get ticket by ID
 */
router.get('/:id', getTicket);

/**
 * POST /api/tickets
 * Create new ticket (admin or technician)
 */
router.post('/', verifyTechnician, createTicket);

/**
 * PUT /api/tickets/:id/status
 * Update ticket status
 */
router.put('/:id/status', verifyTechnician, updateTicketStatus);

/**
 * PATCH /api/tickets/:id/technician
 * Assign technician to ticket (admin only)
 */
router.patch('/:id/technician', verifyAdmin, assignTicket);

/**
 * PUT /api/tickets/:id/assign
 * Assign ticket to technician (admin only)
 */
router.put('/:id/assign', verifyAdmin, assignTicket);

/**
 * PUT /api/tickets/:id/notes
 * Add technical notes to ticket
 */
router.put('/:id/notes', verifyTechnician, addTechnicalNotes);

/**
 * DELETE /api/tickets/:id
 * Delete ticket (admin only)
 */
router.delete('/:id', verifyAdmin, deleteTicket);

module.exports = router;
