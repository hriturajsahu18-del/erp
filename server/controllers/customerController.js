// server/controllers/customerController.js - Customer Management Controller
const { query, execute, queryOne } = require('../models/database');

/**
 * Get all customers with filtering and pagination
 * GET /api/customers?search=&limit=10&offset=0
 */
const getAllCustomers = async (req, res) => {
  try {
    const { search = '', limit = 10, offset = 0 } = req.query;
    const searchParam = `%${search}%`;

    // Build WHERE clause
    let whereClause = '';
    let params = [];

    if (search) {
      whereClause = 'WHERE name LIKE ? OR email LIKE ? OR phone LIKE ?';
      params = [searchParam, searchParam, searchParam];
    }

    // Get total count
    const countSql = `SELECT COUNT(*) as total FROM customers ${whereClause}`;
    const countResult = await query(countSql, params);
    const total = countResult[0].total;

    // Get paginated results
    const sql = `
      SELECT id, name, phone, email, address, created_at, updated_at
      FROM customers
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;

    const results = await query(sql, [...params, parseInt(limit), parseInt(offset)]);

    res.json({
      success: true,
      data: results,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customers',
    });
  }
};

/**
 * Get customer by ID with associated devices
 * GET /api/customers/:id
 */
const getCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await queryOne(
      'SELECT * FROM customers WHERE id = ?',
      [id]
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    // Get associated devices
    const devices = await query(
      'SELECT * FROM devices WHERE customer_id = ? ORDER BY created_at DESC',
      [id]
    );

    res.json({
      success: true,
      data: {
        ...customer,
        devices,
      },
    });
  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch customer',
    });
  }
};

/**
 * Create new customer
 * POST /api/customers
 */
const createCustomer = async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;

    // Validation
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required',
      });
    }

    // Check if email already exists
    const existing = await query('SELECT id FROM customers WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Customer with this email already exists',
      });
    }

    // Insert customer
    const result = await execute(
      'INSERT INTO customers (name, phone, email, address) VALUES (?, ?, ?, ?)',
      [name, phone || null, email, address || null]
    );

    const customer = await queryOne(
      'SELECT * FROM customers WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: customer,
    });
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create customer',
    });
  }
};

/**
 * Update customer
 * PUT /api/customers/:id
 */
const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, email, address } = req.body;

    // Check if customer exists
    const existing = await queryOne('SELECT * FROM customers WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    // If email changed, check if new email exists
    if (email && email !== existing.email) {
      const emailExists = await query('SELECT id FROM customers WHERE email = ?', [email]);
      if (emailExists.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Email already exists',
        });
      }
    }

    // Update customer
    await execute(
      'UPDATE customers SET name = ?, phone = ?, email = ?, address = ? WHERE id = ?',
      [name || existing.name, phone || existing.phone, email || existing.email, address || existing.address, id]
    );

    const updated = await queryOne('SELECT * FROM customers WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Customer updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update customer',
    });
  }
};

/**
 * Delete customer (hard delete)
 * DELETE /api/customers/:id
 */
const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if customer exists
    const customer = await queryOne('SELECT id FROM customers WHERE id = ?', [id]);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    // Delete customer (cascade will handle devices and tickets)
    await execute('DELETE FROM customers WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Customer deleted successfully',
    });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete customer',
    });
  }
};

module.exports = {
  getAllCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
