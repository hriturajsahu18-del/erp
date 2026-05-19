// server/controllers/auditController.js - Audit Logging Controller
const { query, queryOne } = require('../models/database');

/**
 * Get audit logs with filtering and pagination (admin only)
 * GET /api/audit-logs?entity_type=&action=&user_id=&date_from=&date_to=&limit=10&offset=0
 */
const getAuditLogs = async (req, res) => {
  try {
    const {
      entity_type,
      action,
      user_id,
      date_from,
      date_to,
      limit = 10,
      offset = 0,
    } = req.query;

    // Build WHERE clause
    let whereClause = '1=1';
    let params = [];

    if (entity_type) {
      whereClause += ' AND entity_type = ?';
      params.push(entity_type);
    }

    if (action) {
      whereClause += ' AND action = ?';
      params.push(action);
    }

    if (user_id) {
      whereClause += ' AND user_id = ?';
      params.push(parseInt(user_id));
    }

    if (date_from) {
      whereClause += ' AND DATE(a.created_at) >= ?';
      params.push(date_from);
    }

    if (date_to) {
      whereClause += ' AND DATE(a.created_at) <= ?';
      params.push(date_to);
    }

    // Get total count
    const countSql = `SELECT COUNT(*) as total FROM audit_logs a WHERE ${whereClause}`;
    const countResult = await query(countSql, params);
    const total = countResult[0].total;

    // Get paginated results
    const sql = `
      SELECT 
        a.*,
        u.name as user_name,
        u.email as user_email
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE ${whereClause}
      ORDER BY a.created_at DESC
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
    console.error('Get audit logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch audit logs',
    });
  }
};

/**
 * Get audit log by ID
 * GET /api/audit-logs/:id
 */
const getAuditLog = async (req, res) => {
  try {
    const { id } = req.params;

    const auditLog = await queryOne(
      `SELECT 
        a.*,
        u.name as user_name,
        u.email as user_email
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.id = ?`,
      [id]
    );

    if (!auditLog) {
      return res.status(404).json({
        success: false,
        message: 'Audit log not found',
      });
    }

    res.json({
      success: true,
      data: auditLog,
    });
  } catch (error) {
    console.error('Get audit log error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch audit log',
    });
  }
};

/**
 * Export audit logs as JSON (for compliance/reporting)
 * GET /api/audit-logs/export/json
 */
const exportAuditLogs = async (req, res) => {
  try {
    const { date_from, date_to, entity_type } = req.query;

    let whereClause = '1=1';
    let params = [];

    if (date_from) {
      whereClause += ' AND DATE(a.created_at) >= ?';
      params.push(date_from);
    }

    if (date_to) {
      whereClause += ' AND DATE(a.created_at) <= ?';
      params.push(date_to);
    }

    if (entity_type) {
      whereClause += ' AND entity_type = ?';
      params.push(entity_type);
    }

    const sql = `
      SELECT 
        a.*,
        u.name as user_name,
        u.email as user_email
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE ${whereClause}
      ORDER BY a.created_at DESC
    `;

    const results = await query(sql, params);

    // Set response headers for download
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="audit-logs.json"');

    res.json({
      success: true,
      data: results,
      exportDate: new Date().toISOString(),
      totalRecords: results.length,
    });
  } catch (error) {
    console.error('Export audit logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export audit logs',
    });
  }
};

module.exports = {
  getAuditLogs,
  getAuditLog,
  exportAuditLogs,
};
