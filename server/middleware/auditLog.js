// server/middleware/auditLog.js - Audit Logging Middleware
const { execute } = require('../models/database');

/**
 * Capture audit logs for critical operations (POST, PUT, DELETE)
 */
const auditLog = async (req, res, next) => {
  // Store original JSON method
  const originalJson = res.json;

  // Override JSON method to capture response
  res.json = function (data) {
    // Only log on successful operations (status < 400)
    if (res.statusCode < 400 && ['POST', 'PUT', 'DELETE'].includes(req.method)) {
      // Extract entity info from request path
      const pathParts = req.path.split('/').filter(Boolean);
      const entityType = pathParts[2]; // e.g., 'customers', 'devices', 'tickets'
      const entityId = pathParts[3];

      if (entityType && req.user) {
        // Create audit log entry (non-blocking)
        const auditEntry = {
          userId: req.user.userId,
          action: req.method === 'POST' ? 'CREATE' : req.method === 'PUT' ? 'UPDATE' : 'DELETE',
          entityType: entityType.slice(0, -1), // Remove 's' from plural
          entityId: parseInt(entityId) || null,
          oldValue: req.body.oldValue || null,
          newValue: req.body || null,
          ipAddress: req.ip || req.connection.remoteAddress,
        };

        // Log asynchronously without blocking response
        logAuditEntry(auditEntry).catch((err) => {
          console.warn('Failed to log audit entry:', err.message);
        });
      }
    }

    // Call original JSON with data
    return originalJson.call(this, data);
  };

  next();
};

/**
 * Helper function to insert audit log entry
 */
const logAuditEntry = async (entry) => {
  try {
    const sql = `
      INSERT INTO audit_logs 
      (user_id, action, entity_type, entity_id, old_value, new_value, ip_address)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    await execute(sql, [
      entry.userId,
      entry.action,
      entry.entityType,
      entry.entityId,
      JSON.stringify(entry.oldValue),
      JSON.stringify(entry.newValue),
      entry.ipAddress,
    ]);
  } catch (error) {
    console.warn('Audit log insertion failed:', error.message);
  }
};

module.exports = auditLog;
