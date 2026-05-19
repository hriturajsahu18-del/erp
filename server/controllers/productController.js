// server/controllers/productController.js - Product Management Controller
const db = require('../models/database');

/**
 * Get all products with filtering and pagination
 * GET /api/products?category=&status=&limit=10&offset=0
 */
exports.getAll = async (req, res, next) => {
  try {
    const { category = '', status = 'active', limit = 10, offset = 0 } = req.query;

    let query = 'SELECT id, name, description, category, unit_price, tax_rate, status, created_at FROM products';
    const params = [];
    let whereClause = '';

    if (category) {
      whereClause += ' WHERE category = ?';
      params.push(category);
    }

    if (status) {
      whereClause += whereClause ? ' AND status = ?' : ' WHERE status = ?';
      params.push(status);
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM products${whereClause}`;
    const countResult = await db.query(countQuery, params);
    const total = countResult[0]?.[0]?.total;

    // Add pagination
    query += whereClause;
    query += ' ORDER BY category, name ASC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const products = await db.query(query, params);

    res.json({
      success: true,
      data: products,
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

/**
 * Get product by ID
 * GET /api/products/:id
 */
exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [products] = await db.query(
      'SELECT * FROM products WHERE id = ?',
      [id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.json({
      success: true,
      data: products[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new product
 * POST /api/products
 */
exports.create = async (req, res, next) => {
  try {
    const { name, description, category, unit_price, tax_rate = 10, status = 'active' } = req.body;

    // Validation
    if (!name || !category || !unit_price) {
      return res.status(400).json({
        success: false,
        message: 'Name, category, and unit price are required',
      });
    }

    if (!['service', 'amc', 'product'].includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category. Must be service, amc, or product',
      });
    }

    const result = await db.query(
      'INSERT INTO products (name, description, category, unit_price, tax_rate, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name, description || null, category, parseFloat(unit_price), parseFloat(tax_rate), status]
    );

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: {
        id: result.insertId,
        name,
        description,
        category,
        unit_price: parseFloat(unit_price),
        tax_rate: parseFloat(tax_rate),
        status,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update product
 * PUT /api/products/:id
 */
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, category, unit_price, tax_rate, status } = req.body;

    // Check if product exists
    const [existing] = await db.query('SELECT id FROM products WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (category !== undefined) {
      updates.push('category = ?');
      values.push(category);
    }
    if (unit_price !== undefined) {
      updates.push('unit_price = ?');
      values.push(parseFloat(unit_price));
    }
    if (tax_rate !== undefined) {
      updates.push('tax_rate = ?');
      values.push(parseFloat(tax_rate));
    }
    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update',
      });
    }

    values.push(id);
    const query = `UPDATE products SET ${updates.join(', ')} WHERE id = ?`;

    await db.query(query, values);

    res.json({
      success: true,
      message: 'Product updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete product
 * DELETE /api/products/:id
 */
exports.delete = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if product exists
    const [existing] = await db.query('SELECT id FROM products WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    await db.query('DELETE FROM products WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
