// server/models/database.js - Database Query Helper Functions
const pool = require('../config/db');

/**
 * Execute a SELECT query and return all results
 * @param {string} sql - SQL query with ? placeholders
 * @param {array} params - Array of parameter values
 * @returns {Promise<array>} Array of results
 */
const query = async (sql, params = []) => {
  try {
    const [results] = await pool.query(sql, params);
    return results;
  } catch (error) {
    throw new Error(`Database query error: ${error.message}`);
  }
};

/**
 * Execute a SELECT query and return first result
 * @param {string} sql - SQL query with ? placeholders
 * @param {array} params - Array of parameter values
 * @returns {Promise<object|null>} First result or null
 */
const queryOne = async (sql, params = []) => {
  try {
    const [results] = await pool.query(sql, params);
    return results.length > 0 ? results[0] : null;
  } catch (error) {
    throw new Error(`Database query error: ${error.message}`);
  }
};

/**
 * Execute INSERT, UPDATE, or DELETE query
 * @param {string} sql - SQL query with ? placeholders
 * @param {array} params - Array of parameter values
 * @returns {Promise<object>} Result with insertId, affectedRows, etc.
 */
const execute = async (sql, params = []) => {
  try {
    const [result] = await pool.execute(sql, params);
    return result;
  } catch (error) {
    throw new Error(`Database execute error: ${error.message}`);
  }
};

/**
 * Begin a transaction
 * @returns {Promise<connection>} MySQL connection object
 */
const beginTransaction = async () => {
  const conn = await pool.getConnection();
  await conn.beginTransaction();
  return conn;
};

module.exports = {
  query,
  queryOne,
  execute,
  beginTransaction,
  pool,
};
