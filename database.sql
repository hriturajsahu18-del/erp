-- IT Service Management ERP System Database Schema
-- Created for production deployment

-- =====================================================
-- 1. USERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'technician', 'customer') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 2. CUSTOMERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS customers (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 3. DEVICES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS devices (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 4. TICKETS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS tickets (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 5. INVOICES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0,
  total_tax DECIMAL(10, 2) NOT NULL DEFAULT 0,
  total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  payment_status ENUM('unpaid', 'paid', 'cancelled') NOT NULL DEFAULT 'unpaid',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE SET NULL,
  INDEX idx_ticket_id (ticket_id),
  INDEX idx_invoice_number (invoice_number),
  INDEX idx_payment_status (payment_status),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 6. INVOICE_ITEMS TABLE (Line items with item-level tax)
-- =====================================================
CREATE TABLE IF NOT EXISTS invoice_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL,
  description VARCHAR(255) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(10, 2) NOT NULL,
  tax_rate DECIMAL(5, 2) NOT NULL DEFAULT 0,
  tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  line_total DECIMAL(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  INDEX idx_invoice_id (invoice_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 7. AUDIT_LOGS TABLE (For compliance & tracking)
-- =====================================================
CREATE TABLE IF NOT EXISTS audit_logs (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- SEED DATA: Initial Admin User
-- =====================================================
-- Password: admin123 (hashed with bcrypt, rounds=10)
-- Hash: $2b$10$K.iPy7l2.W1YT5xWnMzGVOiVv3.d7Rqq8q5QqQd5QqQd5QqQd5QqQ
-- Replace this with actual bcrypt hash in production
INSERT IGNORE INTO users (name, email, password, role) VALUES 
('Administrator', 'admin@itsm.local', '$2b$10$K.iPy7l2.W1YT5xWnMzGVOiVv3.d7Rqq8q5QqQd5QqQd5QqQd5QqQ', 'admin');

-- =====================================================
-- TEST DATA (Optional - Remove in production)
-- =====================================================
-- Sample technician user
-- Password: tech123
INSERT IGNORE INTO users (name, email, password, role) VALUES 
('John Smith (Technician)', 'john.smith@itsm.local', '$2b$10$uVnB5YQJ8m8d8P5nT3hJ/.l3K5l6L5m6M5n6O5p6Q5r6S5t6U5u6', 'technician');

-- Sample customer
INSERT IGNORE INTO customers (name, phone, email, address) VALUES 
('Acme Corporation', '+1-555-0101', 'contact@acme.local', '123 Business St, Tech City, TC 12345');

-- Sample device
INSERT IGNORE INTO devices (customer_id, device_name, serial_number, warranty_expiry, status) VALUES 
(1, 'Desktop Workstation', 'SN-12345-ABC', '2026-12-31', 'under_warranty'),
(1, 'Laptop Computer', 'SN-67890-XYZ', '2025-06-30', 'out_of_warranty');

-- =====================================================
-- CREATE STORED PROCEDURES (Optional, for complex operations)
-- =====================================================
DELIMITER //

CREATE PROCEDURE IF NOT EXISTS sp_generate_invoice_number()
BEGIN
  -- Simple invoice numbering: INV-YYYYMMDD-XXXXXX (where X is sequential)
  SELECT CONCAT('INV-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', LPAD(LAST_INSERT_ID(), 6, '0')) AS invoice_number;
END //

DELIMITER ;

-- =====================================================
-- DATABASE INITIALIZATION COMPLETE
-- =====================================================
-- Run this script on your MySQL instance:
-- mysql -u username -p database_name < database.sql
