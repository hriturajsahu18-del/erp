// server/controllers/authController.js - Authentication Controller
const bcrypt = require('bcrypt');
const { query, execute } = require('../models/database');
const { generateToken } = require('../middleware/auth');

/**
 * Register a new user (admin-only)
 * POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }

    if (!['admin', 'technician', 'customer'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role',
      });
    }

    // Check if email already exists
    const existingUser = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const result = await execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );

    const userId = result.insertId;

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: userId,
        name,
        email,
        role,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
    });
  }
};

/**
 * Login user and return JWT token
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }
     const users = await query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      // Log failed login attempt
      logLoginAttempt(email, false);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const user = users[0];

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      // Log failed login attempt
      logLoginAttempt(email, false);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Generate JWT token
    const token = generateToken(user.id, user.email, user.role);

    // Log successful login attempt
    logLoginAttempt(email, true);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
    });
  }
};

/**
 * Helper function to log login attempts to audit trail
 */
const logLoginAttempt = async (email, success) => {
  try {
    const user = await query('SELECT id FROM users WHERE email = ?', [email]);
    const userId = user.length > 0 ? user[0].id : null;

    await execute(
      'INSERT INTO audit_logs (user_id, action, entity_type, entity_id) VALUES (?, ?, ?, ?)',
      [userId, success ? 'LOGIN_SUCCESS' : 'LOGIN_FAILED', 'auth', null]
    );
  } catch (error) {
    console.warn('Failed to log login attempt:', error.message);
  }
};

module.exports = {
  register,
  login,
};
