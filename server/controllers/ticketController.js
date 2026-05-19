// server/controllers/ticketController.js - Ticket Management Controller
const { query, execute, queryOne } = require('../models/database');
const { sendTicketCreatedEmail, sendTicketStatusChangeEmail } = require('../utils/emailService');

/**
 * Get all tickets with advanced filtering and pagination
 * GET /api/tickets?status=&priority=&customer_id=&technician_id=&date_from=&date_to=&limit=10&offset=0
 */
const getAllTickets = async (req, res) => {
  try {
    const {
      status,
      priority,
      customer_id,
      technician_id,
      date_from,
      date_to,
      limit = 10,
      offset = 0,
    } = req.query;

    // Build WHERE clause based on filters
    let whereClause = '1=1';
    let params = [];

    // For technicians, show only their assigned tickets
    if (req.user.role === 'technician') {
      whereClause += ' AND (technician_id = ? OR status = ?)';
      params.push(req.user.userId, 'pending');
    }

    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }

    if (priority) {
      whereClause += ' AND priority = ?';
      params.push(priority);
    }

    if (customer_id) {
      whereClause += ' AND customer_id = ?';
      params.push(parseInt(customer_id));
    }

    if (technician_id) {
      whereClause += ' AND technician_id = ?';
      params.push(parseInt(technician_id));
    }

    if (date_from) {
      whereClause += ' AND DATE(created_at) >= ?';
      params.push(date_from);
    }

    if (date_to) {
      whereClause += ' AND DATE(created_at) <= ?';
      params.push(date_to);
    }

    // Get total count
    const countSql = `SELECT COUNT(*) as total FROM tickets WHERE ${whereClause}`;
    const countResult = await query(countSql, params);
    const total = countResult?.[0]?.total;
    whereClause = whereClause.replaceAll("customer_id","t.customer_id").replaceAll("status", "t.status");

    // Get paginated results with joined data
    const sql = `
      SELECT 
        t.*,
        t.technician_id,
        c.name as customer_name,
        c.email as customer_email,
        d.device_name,
        d.serial_number,
        d.warranty_expiry,
        u.name as technician_name
      FROM tickets t
      LEFT JOIN customers c ON t.customer_id = c.id
      LEFT JOIN devices d ON t.device_id = d.id
      LEFT JOIN users u ON t.technician_id = u.id
      WHERE ${whereClause}
      ORDER BY t.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const results = await query(sql, [...params, parseInt(limit), parseInt(offset)]);

    // Add warranty warning to each ticket
    const ticketsWithWarrantyCheck = results.map((ticket) => ({
      ...ticket,
      warranty_expired: ticket.warranty_expiry && new Date(ticket.warranty_expiry) < new Date(),
    }));

    res.json({
      success: true,
      data: ticketsWithWarrantyCheck,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tickets',
    });
  }
};

/**
 * Get ticket by ID with full details
 * GET /api/tickets/:id
 */
const getTicket = async (req, res) => {
  try {
    const { id } = req.params;

    const ticket = await queryOne(
      `SELECT 
        t.*,
        t.technician_id,
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone,
        d.device_name,
        d.serial_number,
        d.warranty_expiry,
        u.name as technician_name
      FROM tickets t
      LEFT JOIN customers c ON t.customer_id = c.id
      LEFT JOIN devices d ON t.device_id = d.id
      LEFT JOIN users u ON t.technician_id = u.id
      WHERE t.id = ?`,
      [id]
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    // Add warranty expired flag
    ticket.warranty_expired = ticket.warranty_expiry && new Date(ticket.warranty_expiry) < new Date();

    res.json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ticket',
    });
  }
};

/**
 * Create new ticket
 * POST /api/tickets
 */
const createTicket = async (req, res) => {
  try {
    const { customer_id, device_id, issue_description, priority, technician_id } = req.body;

    // Validation
    if (!customer_id || !issue_description) {
      return res.status(400).json({
        success: false,
        message: 'Customer ID and issue description are required',
      });
    }

    // Check if customer exists
    const customer = await queryOne('SELECT id, email, name FROM customers WHERE id = ?', [customer_id]);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    // If device specified, check warranty status
    let warrantyStatus = 'unknown';
    if (device_id) {
      const device = await queryOne(
        'SELECT id, warranty_expiry FROM devices WHERE id = ? AND customer_id = ?',
        [device_id, customer_id]
      );

      if (device) {
        if (device.warranty_expiry) {
          const expiryDate = new Date(device.warranty_expiry);
          const today = new Date();
          warrantyStatus = expiryDate > today ? 'covered' : 'expired';
        }
      }
    }

    // If technician_id specified, validate it exists
    let initialStatus = 'pending';
    if (technician_id) {
      const technician = await queryOne(
        'SELECT id FROM users WHERE id = ? AND role = ?',
        [technician_id, 'technician']
      );

      if (!technician) {
        return res.status(404).json({
          success: false,
          message: 'Technician not found',
        });
      }
      // Set status to in_progress if technician is assigned
      initialStatus = 'in_progress';
    }

    // Create ticket
    const result = await execute(
      `INSERT INTO tickets 
       (customer_id, device_id, issue_description, status, priority, warranty_status, technician_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [customer_id, device_id || null, issue_description, initialStatus, priority || 'medium', warrantyStatus, technician_id || null]
    );

    const ticket = await queryOne('SELECT * FROM tickets WHERE id = ?', [result.insertId]);

    // Send email notification (non-blocking)
    sendTicketCreatedEmail(customer.email, ticket);

    res.status(201).json({
      success: true,
      message: 'Ticket created successfully',
      data: ticket,
    });
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create ticket',
    });
  }
};

/**
 * Update ticket status
 * PUT /api/tickets/:id/status
 */
const updateTicketStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validation
    if (!['pending', 'in_progress', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
    }

    // Get current ticket
    const ticket = await queryOne(
      'SELECT t.*, c.email FROM tickets t LEFT JOIN customers c ON t.customer_id = c.id WHERE t.id = ?',
      [id]
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    if (req.user.role === 'technician') {
      if (ticket.technician_id && ticket.technician_id !== req.user.userId) {
        return res.status(403).json({
          success: false,
          message: 'You may only update tickets assigned to you',
        });
      }

      if (status === 'in_progress' && !ticket.technician_id) {
        await execute('UPDATE tickets SET technician_id = ? WHERE id = ?', [req.user.userId, id]);
      }
    }

    const oldStatus = ticket.status;

    // Update ticket
    await execute('UPDATE tickets SET status = ? WHERE id = ?', [status, id]);

    // Send email notification (non-blocking)
    if (oldStatus !== status && ticket.email) {
      sendTicketStatusChangeEmail(ticket.email, id, oldStatus, status);
    }

    const updated = await queryOne('SELECT * FROM tickets WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Ticket status updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('Update ticket status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update ticket',
    });
  }
};

/**
 * Assign ticket to technician (admin only)
 * PUT /api/tickets/:id/assign
 */
const assignTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { technician_id } = req.body;

    // Validation
    if (!technician_id) {
      return res.status(400).json({
        success: false,
        message: 'Technician ID is required',
      });
    }

    // Check if ticket exists
    const ticket = await queryOne('SELECT * FROM tickets WHERE id = ?', [id]);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    // Check if technician exists and has technician role
    const technician = await queryOne(
      'SELECT id FROM users WHERE id = ? AND role = ?',
      [technician_id, 'technician']
    );

    if (!technician) {
      return res.status(404).json({
        success: false,
        message: 'Technician not found',
      });
    }

    // Assign ticket
    await execute(
      'UPDATE tickets SET technician_id = ?, status = ? WHERE id = ?',
      [technician_id, 'in_progress', id]
    );

    const updated = await queryOne('SELECT * FROM tickets WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Ticket assigned successfully',
      data: updated,
    });
  } catch (error) {
    console.error('Assign ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign ticket',
    });
  }
};

/**
 * Add technical notes to ticket
 * PUT /api/tickets/:id/notes
 */
const addTechnicalNotes = async (req, res) => {
  try {
    const { id } = req.params;
    const { technical_notes } = req.body;

    // Check if ticket exists
    const ticket = await queryOne('SELECT * FROM tickets WHERE id = ?', [id]);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    // Update technical notes
    await execute(
      'UPDATE tickets SET technical_notes = ? WHERE id = ?',
      [technical_notes, id]
    );

    const updated = await queryOne('SELECT * FROM tickets WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Technical notes updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('Add technical notes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update technical notes',
    });
  }
};

/**
 * Delete ticket (hard delete, only if pending)
 * DELETE /api/tickets/:id
 */
const deleteTicket = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if ticket exists
    const ticket = await queryOne('SELECT * FROM tickets WHERE id = ?', [id]);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    // Only allow deletion if pending or cancelled
    if (!['pending', 'cancelled'].includes(ticket.status)) {
      return res.status(400).json({
        success: false,
        message: 'Can only delete pending or cancelled tickets',
      });
    }

    // Delete ticket
    await execute('DELETE FROM tickets WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Ticket deleted successfully',
    });
  } catch (error) {
    console.error('Delete ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete ticket',
    });
  }
};

module.exports = {
  getAllTickets,
  getTicket,
  createTicket,
  updateTicketStatus,
  assignTicket,
  addTechnicalNotes,
  deleteTicket,
};
