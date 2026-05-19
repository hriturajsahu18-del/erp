// server/controllers/deviceController.js - Device Management Controller
const { query, execute, queryOne } = require('../models/database');

/**
 * Get all devices with filtering and pagination
 * GET /api/devices?customer_id=&status=&limit=10&offset=0
 */
const getAllDevices = async (req, res) => {
  try {
    const { customer_id, status, limit = 10, offset = 0 } = req.query;

    // Build WHERE clause
    let whereClause = '1=1';
    let params = [];

    if (customer_id) {
      whereClause += ' AND customer_id = ?';
      params.push(parseInt(customer_id));
    }

    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }

    // Get total count
    const countSql = `SELECT COUNT(*) as total FROM devices WHERE ${whereClause}`;
    const countResult = await query(countSql, params);
    const total = countResult[0].total;

    // Get paginated results
    const sql = `
      SELECT d.*, c.name as customer_name
      FROM devices d
      LEFT JOIN customers c ON d.customer_id = c.id
      WHERE ${whereClause}
      ORDER BY d.created_at DESC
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
    console.error('Get devices error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch devices',
    });
  }
};

/**
 * Get device by ID
 * GET /api/devices/:id
 */
const getDevice = async (req, res) => {
  try {
    const { id } = req.params;

    const device = await queryOne(
      `SELECT d.*, c.name as customer_name 
       FROM devices d
       LEFT JOIN customers c ON d.customer_id = c.id
       WHERE d.id = ?`,
      [id]
    );

    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found',
      });
    }

    res.json({
      success: true,
      data: device,
    });
  } catch (error) {
    console.error('Get device error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch device',
    });
  }
};

/**
 * Create new device
 * POST /api/devices
 */
const createDevice = async (req, res) => {
  try {
    const { customer_id, device_name, serial_number, warranty_expiry } = req.body;

    // Validation
    if (!customer_id || !device_name) {
      return res.status(400).json({
        success: false,
        message: 'Customer ID and device name are required',
      });
    }

    // Check if customer exists
    const customer = await queryOne('SELECT id FROM customers WHERE id = ?', [customer_id]);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    // Check if serial number already exists
    if (serial_number) {
      const existing = await query('SELECT id FROM devices WHERE serial_number = ?', [serial_number]);
      if (existing.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Device with this serial number already exists',
        });
      }
    }

    // Determine warranty status
    let warrantyStatus = 'unknown';
    if (warranty_expiry) {
      const expiryDate = new Date(warranty_expiry);
      const today = new Date();
      warrantyStatus = expiryDate > today ? 'covered' : 'expired';
    }

    // Insert device
    const result = await execute(
      `INSERT INTO devices (customer_id, device_name, serial_number, warranty_expiry, status, warranty_status)
       VALUES (?, ?, ?, ?, 'active', ?)`,
      [customer_id, device_name, serial_number || null, warranty_expiry || null, warrantyStatus]
    );

    const device = await queryOne('SELECT * FROM devices WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Device created successfully',
      data: device,
    });
  } catch (error) {
    console.error('Create device error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create device',
    });
  }
};

/**
 * Update device
 * PUT /api/devices/:id
 */
const updateDevice = async (req, res) => {
  try {
    const { id } = req.params;
    const { device_name, serial_number, warranty_expiry, status } = req.body;

    // Check if device exists
    const existing = await queryOne('SELECT * FROM devices WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Device not found',
      });
    }

    // If serial number changed, check if new serial exists
    if (serial_number && serial_number !== existing.serial_number) {
      const serialExists = await query('SELECT id FROM devices WHERE serial_number = ?', [serial_number]);
      if (serialExists.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'Serial number already exists',
        });
      }
    }

    // Determine warranty status
    let warrantyStatus = existing.warranty_status;
    if (warranty_expiry) {
      const expiryDate = new Date(warranty_expiry);
      const today = new Date();
      warrantyStatus = expiryDate > today ? 'covered' : 'expired';
    }

    // Update device
    await execute(
      `UPDATE devices SET device_name = ?, serial_number = ?, warranty_expiry = ?, status = ?, warranty_status = ?
       WHERE id = ?`,
      [
        device_name || existing.device_name,
        serial_number !== undefined ? serial_number : existing.serial_number,
        warranty_expiry || existing.warranty_expiry,
        status || existing.status,
        warrantyStatus,
        id,
      ]
    );

    const updated = await queryOne('SELECT * FROM devices WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Device updated successfully',
      data: updated,
    });
  } catch (error) {
    console.error('Update device error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update device',
    });
  }
};

/**
 * Delete device (hard delete)
 * DELETE /api/devices/:id
 */
const deleteDevice = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if device exists
    const device = await queryOne('SELECT id FROM devices WHERE id = ?', [id]);
    if (!device) {
      return res.status(404).json({
        success: false,
        message: 'Device not found',
      });
    }

    // Delete device
    await execute('DELETE FROM devices WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Device deleted successfully',
    });
  } catch (error) {
    console.error('Delete device error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete device',
    });
  }
};

module.exports = {
  getAllDevices,
  getDevice,
  createDevice,
  updateDevice,
  deleteDevice,
};
