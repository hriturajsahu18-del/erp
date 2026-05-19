const bcrypt = require('bcrypt');
const { queryOne, execute } = require('./models/database');
require('dotenv').config();

const ADMIN_NAME = 'Administrator';
const ADMIN_EMAIL = 'admin@itsm.local';
const ADMIN_PASSWORD = 'admin@123';
const ADMIN_ROLE = 'admin';

async function addAdminUser() {
  try {
    console.log('Connecting to database and checking existing admin user...');

    const existingUser = await queryOne('SELECT id, email, role FROM users WHERE email = ?', [ADMIN_EMAIL]);

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

    if (existingUser) {
      console.log(`User with email ${ADMIN_EMAIL} already exists. Updating password and role to admin.`);
      await execute(
        'UPDATE users SET password = ?, role = ? WHERE id = ?',
        [hashedPassword, ADMIN_ROLE, existingUser.id]
      );
      console.log('Admin user updated successfully.');
    } else {
      const result = await execute(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [ADMIN_NAME, ADMIN_EMAIL, hashedPassword, ADMIN_ROLE]
      );
      console.log(`Admin user created with id ${result.insertId}.`);
    }

    console.log('Done. Use the following credentials to log in:');
    console.log(`  Email: ${ADMIN_EMAIL}`);
    console.log(`  Password: ${ADMIN_PASSWORD}`);
    process.exit(0);
  } catch (error) {
    console.error('Failed to create or update admin user:', error.message);
    process.exit(1);
  }
}

addAdminUser();
