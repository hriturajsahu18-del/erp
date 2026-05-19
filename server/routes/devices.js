// server/routes/devices.js - Device Routes
const express = require('express');
const router = express.Router();
const { verifyAdmin } = require('../middleware/auth');
const {
  getAllDevices,
  getDevice,
  createDevice,
  updateDevice,
  deleteDevice,
} = require('../controllers/deviceController');

/**
 * GET /api/devices
 * Get all devices (with filtering and pagination)
 */
router.get('/', getAllDevices);

/**
 * GET /api/devices/:id
 * Get device by ID
 */
router.get('/:id', getDevice);

/**
 * POST /api/devices
 * Create new device (admin only)
 */
router.post('/', verifyAdmin, createDevice);

/**
 * PUT /api/devices/:id
 * Update device (admin only)
 */
router.put('/:id', verifyAdmin, updateDevice);

/**
 * DELETE /api/devices/:id
 * Delete device (admin only)
 */
router.delete('/:id', verifyAdmin, deleteDevice);

module.exports = router;
