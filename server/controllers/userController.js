// server/controllers/userController.js - User (Technician) Management
const db = require('../models/database');
const bcrypt = require('bcrypt');

// Get all users with optional role filter
exports.getAll = async (req, res, next) => {
  try {
    const { role = '', limit = 10, offset = 0 } = req.query;
    
    let query = 'SELECT id, name, email, phone, role, created_at FROM users';
    const params = [];
    
    if (role) {
      query += ' WHERE role = ?';
      params.push(role);
    }
    
    // Get total count
    const countQuery = query.replace('SELECT id, name, email, phone, role, created_at FROM users', 'SELECT COUNT(*) as total FROM users');
    const [countResult] = await db.query(countQuery, params);
    const total = countResult[0]?.total;
    
    // Add pagination
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    const users = await db.query(query, params);
    
    res.json({
      success: true,
      data: users,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get user by ID
exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const [users] = await db.query(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?',
      [id]
    );
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    res.json({
      success: true,
      data: users[0],
    });
  } catch (error) {
    next(error);
  }
};

// Create new user (technician)
exports.create = async (req, res, next) => {
  try {
    const { name, email, password, phone = '', role = 'technician'} = req.body;
    
    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }
    
    // Check if user already exists
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing?.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists',
      });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Insert new user
    const result = await db.query(
      'INSERT INTO users (name, email, password, phone, role, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [name, email, hashedPassword, phone, role]
    );
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        id: result.insertId,
        name,
        email,
        phone,
        role
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update user
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, phone } = req.body;
    
    // Check if user exists
    const [existing] = await db.query('SELECT id FROM users WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    // Build update query
    const updates = [];
    const values = [];
    
    if (name) {
      updates.push('name = ?');
      values.push(name);
    }
    if (email) {
      updates.push('email = ?');
      values.push(email);
    }
    if (phone !== undefined) {
      updates.push('phone = ?');
      values.push(phone);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update',
      });
    }
    
    values.push(id);
    const query = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
    
    await db.query(query, values);
    
    res.json({
      success: true,
      message: 'User updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Delete user
exports.delete = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check if user exists
    const [existing] = await db.query('SELECT id FROM users WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    // Delete user
    await db.query('DELETE FROM users WHERE id = ?', [id]);
    
    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
