// server/index.js - Main Express Server Entry Point
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

// Import middleware and routes
const errorHandler = require('./middleware/errorHandler');
const auditLog = require('./middleware/auditLog');
const { verifyToken } = require('./middleware/auth');

// Import route files
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const deviceRoutes = require('./routes/devices');
const userRoutes = require('./routes/users');
const productRoutes = require('./routes/products');
const ticketRoutes = require('./routes/tickets');
const invoiceRoutes = require('./routes/invoices');
const auditRoutes = require('./routes/audit');
const { register } = require('./controllers/authController');

const app = express();

// =====================================================
// MIDDLEWARE SETUP
// =====================================================

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Audit logging middleware (for protected routes)
app.use(auditLog);

// =====================================================
// HEALTH CHECK ENDPOINT
// =====================================================
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// =====================================================
// API ROUTES
// =====================================================

// Authentication routes (public)
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/customers', verifyToken, customerRoutes);
app.use('/api/devices', verifyToken, deviceRoutes);
app.use('/api/users', verifyToken, userRoutes);
app.use('/api/products', verifyToken, productRoutes);
app.use('/api/tickets', verifyToken, ticketRoutes);
app.use('/api/invoices', verifyToken, invoiceRoutes);
app.use('/api/audit-logs', verifyToken, auditRoutes);

// =====================================================
// 404 HANDLER
// =====================================================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// =====================================================
// ERROR HANDLER MIDDLEWARE
// =====================================================
app.use(errorHandler);

// =====================================================
// SERVER STARTUP
// =====================================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║  ITSM ERP Backend Server               ║
║  Starting on port ${PORT}               ║
║  Environment: ${process.env.NODE_ENV}   ║
╚════════════════════════════════════════╝
  `);
  console.log(`✓ Database connection initialized`);
  console.log(`✓ CORS enabled for: ${process.env.CORS_ORIGIN}`);
  console.log(`✓ Ready to accept requests\n`);
});
