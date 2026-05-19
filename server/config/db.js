// server/config/db.js - Database Connection Pool Configuration
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'itsm_erp_db',
  waitForConnections: true,
  connectionLimit: parseInt(process.env.DB_POOL_LIMIT || 10),
  queueLimit: 0,
  enableKeepAlive: true,
  charset: 'utf8mb4',
});

// Test connection on startup
pool.getConnection()
  .then((conn) => {
    console.log('✓ MySQL connection pool initialized successfully');
    conn.release();
  })
  .catch((err) => {
    console.error('✗ Error initializing MySQL connection pool:', err.message);
    process.exit(1);
  });

module.exports = pool;
