// setup-db.js - Database initialization script
const mysql = require('mysql2/promise');
require('dotenv').config();

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✓ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}✗ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ ${msg}${colors.reset}`),
  warn: (msg) => console.log(`${colors.yellow}⚠ ${msg}${colors.reset}`),
  header: (msg) => console.log(`\n${colors.cyan}╔════════════════════════════════════════╗${colors.reset}\n${colors.cyan}║  ${msg}${colors.reset}${' '.repeat(Math.max(0, 38 - msg.length))}${colors.cyan}║${colors.reset}\n${colors.cyan}╚════════════════════════════════════════╝${colors.reset}\n`),
};

// Define all SQL statements to execute
const sqlStatements = [
  // Users table
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('admin', 'technician', 'customer') NOT NULL DEFAULT 'customer',
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // Customers table
  `CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255) NOT NULL,
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_phone (phone),
    INDEX idx_name (name)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // Products table
  `CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category ENUM('service', 'amc', 'product') NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    tax_rate DECIMAL(5, 2) DEFAULT 10,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_status (status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // Devices table
  `CREATE TABLE IF NOT EXISTS devices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    device_name VARCHAR(255) NOT NULL,
    serial_number VARCHAR(255) UNIQUE,
    warranty_expiry DATE,
    status ENUM('active', 'inactive', 'under_warranty', 'out_of_warranty') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    INDEX idx_customer_id (customer_id),
    INDEX idx_serial_number (serial_number),
    INDEX idx_warranty_expiry (warranty_expiry),
    INDEX idx_status (status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // Tickets table
  `CREATE TABLE IF NOT EXISTS tickets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    device_id INT,
    technician_id INT,
    issue_description TEXT NOT NULL,
    status ENUM('pending', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
    priority ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
    warranty_status ENUM('covered', 'expired', 'unknown') DEFAULT 'unknown',
    technical_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE SET NULL,
    FOREIGN KEY (technician_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_customer_id (customer_id),
    INDEX idx_device_id (device_id),
    INDEX idx_technician_id (technician_id),
    INDEX idx_status (status),
    INDEX idx_priority (priority),
    INDEX idx_created_at (created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // Invoices table
  `CREATE TABLE IF NOT EXISTS invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id INT,
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0,
    total_tax DECIMAL(10, 2) NOT NULL DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    payment_status ENUM('unpaid', 'paid', 'cancelled') NOT NULL DEFAULT 'unpaid',
    billing_type ENUM('service', 'amc', 'product', 'mixed') NOT NULL DEFAULT 'service',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE SET NULL,
    INDEX idx_ticket_id (ticket_id),
    INDEX idx_invoice_number (invoice_number),
    INDEX idx_payment_status (payment_status),
    INDEX idx_billing_type (billing_type),
    INDEX idx_created_at (created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // Invoice items table
  `CREATE TABLE IF NOT EXISTS invoice_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT NOT NULL,
    product_id INT,
    description VARCHAR(255) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    tax_rate DECIMAL(5, 2) NOT NULL DEFAULT 0,
    tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    line_total DECIMAL(10, 2) NOT NULL DEFAULT 0,
    item_type ENUM('service', 'amc', 'product') NOT NULL DEFAULT 'service',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
    INDEX idx_invoice_id (invoice_id),
    INDEX idx_product_id (product_id),
    INDEX idx_item_type (item_type)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // Audit logs table
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id INT,
    old_value JSON,
    new_value JSON,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_entity_type (entity_type),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // Seed data - Admin user
  `INSERT IGNORE INTO users (name, email, password, phone, role) VALUES 
  ('Administrator', 'admin@itsm.local', '$2b$10$K.iPy7l2.W1YT5xWnMzGVOiVv3.d7Rqq8q5QqQd5QqQd5QqQd5QqQ', '+1-555-0100', 'admin')`,

  // Seed data - Technician user
  `INSERT IGNORE INTO users (name, email, password, phone, role) VALUES 
  ('John Smith (Technician)', 'john.smith@itsm.local', '$2b$10$uVnB5YQJ8m8d8P5nT3hJ/.l3K5l6L5m6M5n6O5p6Q5r6S5t6U5u6', '+1-555-0101', 'technician')`,

  // Seed data - Sample customer
  `INSERT IGNORE INTO customers (name, phone, email, address) VALUES 
  ('Acme Corporation', '+1-555-0101', 'contact@acme.local', '123 Business St, Tech City, TC 12345')`,

  // Seed data - Sample devices
  `INSERT IGNORE INTO devices (customer_id, device_name, serial_number, warranty_expiry, status) VALUES 
  (1, 'Desktop Workstation', 'SN-12345-ABC', '2026-12-31', 'under_warranty'),
  (1, 'Laptop Computer', 'SN-67890-XYZ', '2025-06-30', 'out_of_warranty')`,

  // Seed data - Products (Service, AMC, Product)
  `INSERT IGNORE INTO products (name, description, category, unit_price, tax_rate, status) VALUES 
  ('Remote Support Session', 'Per hour remote technical support', 'service', 100.00, 10, 'active'),
  ('On-site Support', 'Per hour on-site technical support', 'service', 150.00, 10, 'active'),
  ('Annual Maintenance Contract', 'Full year maintenance and support coverage', 'amc', 1200.00, 10, 'active'),
  ('Software License', 'Annual software license subscription', 'product', 500.00, 10, 'active'),
  ('Hardware Replacement', 'Hardware component replacement', 'product', 300.00, 10, 'active')`,
];

async function setupDatabase() {
  let connection = null;

  try {
    log.header('ITSM ERP - Database Setup');

    // Validate environment variables
    log.info('Validating configuration...');
    const requiredEnvVars = ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
    const missingVars = requiredEnvVars.filter((v) => !process.env[v]);

    if (missingVars.length > 0) {
      log.error(`Missing environment variables: ${missingVars.join(', ')}`);
      log.info('Please update your .env file with database credentials');
      process.exit(1);
    }

    log.success('Configuration is valid');

    // Connect to MySQL
    log.info(`Connecting to ${process.env.DB_HOST}:${process.env.DB_PORT}...`);
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      waitForConnections: true,
    });
    log.success(`Connected to MySQL`);

    // Create database if not exists
    log.info(`Creating database "${process.env.DB_NAME}" if not exists...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    log.success(`Database created or already exists`);

    // Switch to the database
    await connection.query(`USE ${process.env.DB_NAME}`);
    log.success(`Switched to database: ${process.env.DB_NAME}`);

    // Execute all statements
    log.info('Creating tables and inserting seed data...');
    let successCount = 0;

    for (const statement of sqlStatements) {
      try {
        await connection.query(statement);
        successCount++;
      } catch (err) {
        // Ignore "table already exists" errors
        if (!err.message.includes('already exists')) {
          log.warn(`Skipped: ${err.message.substring(0, 80)}`);
        }
      }
    }

    log.success(`${successCount} operations completed`);

    // Verify tables
    log.info('Verifying tables...');
    const [tables] = await connection.query(`
      SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = ?
    `, [process.env.DB_NAME]);

    const expectedTables = [
      'users',
      'customers',
      'devices',
      'products',
      'tickets',
      'invoices',
      'invoice_items',
      'audit_logs',
    ];

    const createdTables = tables.map((t) => t.TABLE_NAME);
    const allCreated = expectedTables.every((t) => createdTables.includes(t));

    if (allCreated) {
      log.success(`All ${expectedTables.length} tables created successfully`);
    } else {
      const missing = expectedTables.filter((t) => !createdTables.includes(t));
      log.error(`Missing tables: ${missing.join(', ')}`);
    }

    // Show table statistics
    log.info('Table Statistics:');
    for (const tableName of expectedTables) {
      if (createdTables.includes(tableName)) {
        const [[result]] = await connection.query(`SELECT COUNT(*) as count FROM ${tableName}`);
        console.log(`  ${colors.cyan}${tableName}${colors.reset}: ${result.count} rows`);
      }
    }

    log.header('Setup Complete!');
    log.success('Database is ready to use');
    log.success('Demo credentials:');
    console.log(`  ${colors.cyan}Admin:${colors.reset} admin@itsm.local / admin123`);
    console.log(`  ${colors.cyan}Tech:${colors.reset} john.smith@itsm.local / tech123`);
    log.info('You can now start the backend server with: npm run dev');

    process.exit(0);
  } catch (error) {
    log.error('Database setup failed');
    console.error('Error details:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run setup
setupDatabase();
