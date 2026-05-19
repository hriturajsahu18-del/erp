// server/routes/auth.js - Authentication Routes
const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', register);

/**
 * POST /api/auth   
 * Login and receive JWT token
 */
router.post('/login', login);

module.exports = router;
