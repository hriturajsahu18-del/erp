// server/middleware/auth.js - JWT Authentication & Authorization Middleware
const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Verify JWT token and attach user to request
 */
const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.',
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }
};

/**
 * Middleware to verify admin role
 */
const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }
    next();
  });
};

/**
 * Middleware to verify technician or admin role
 */
const verifyTechnician = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.role !== 'technician' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Technician access required',
      });
    }
    next();
  });
};

/**
 * Middleware to check specific role
 */
const roleCheck = (requiredRole) => {
  return (req, res, next) => {
    verifyToken(req, res, () => {
      if (req.user.role !== requiredRole) {
        return res.status(403).json({
          success: false,
          message: `${requiredRole} access required`,
        });
      }
      next();
    });
  };
};

/**
 * Generate JWT token
 */
const generateToken = (userId, email, role) => {
  return jwt.sign(
    { userId, email, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRY || '24h' }
  );
};

module.exports = {
  verifyToken,
  verifyAdmin,
  verifyTechnician,
  roleCheck,
  generateToken,
};
