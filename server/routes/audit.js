// server/routes/audit.js - Audit Log Routes
const express = require('express');
const router = express.Router();
const { verifyAdmin } = require('../middleware/auth');
const {
  getAuditLogs,
  getAuditLog,
  exportAuditLogs,
} = require('../controllers/auditController');

/**
 * GET /api/audit-logs
 * Get all audit logs (admin only, with filtering and pagination)
 */
router.get('/', verifyAdmin, getAuditLogs);

/**
 * GET /api/audit-logs/:id
 * Get audit log by ID (admin only)
 */
router.get('/:id', verifyAdmin, getAuditLog);

/**
 * GET /api/audit-logs/export/json
 * Export audit logs as JSON (admin only)
 */
router.get('/export/json', verifyAdmin, exportAuditLogs);

module.exports = router;
