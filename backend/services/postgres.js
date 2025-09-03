import pkg from "pg";
const { Pool } = pkg;

// ==================== DATABASE CONNECTION ====================

let pool = null;

/**
 * Get or create PostgreSQL connection pool
 * @returns {Pool} PostgreSQL connection pool
 */
export function getPool() {
  if (!pool) {
    pool = new Pool({
      user: process.env.PG_USER,
      host: process.env.PG_HOST,
      database: process.env.PG_DB,
      password: process.env.PG_PASSWORD,
      port: process.env.PG_PORT || 5432,
    });
  }
  return pool;
}

// ==================== DATABASE OPERATIONS ====================

/**
 * Add a new record to any table
 * @param {string} table - Table name
 * @param {object} data - Data object with column-value pairs
 * @returns {object} The inserted record
 */
export async function addRecord(table, data) {
  const client = await getPool().connect();
  try {
    // Validate table name to prevent SQL injection
    if (!table || typeof table !== 'string' || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(table)) {
      throw new Error('Invalid table name');
    }
    
    // Validate data object
    if (!data || typeof data !== 'object' || Object.keys(data).length === 0) {
      throw new Error('Data object is required and cannot be empty');
    }
    
    // Build dynamic INSERT query
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = values.map((_, index) => `$${index + 1}`);
    
    const query = `
      INSERT INTO "${table}" (${columns.map(col => `"${col}"`).join(', ')})
      VALUES (${placeholders.join(', ')})
      RETURNING *
    `;
    
    const res = await client.query(query, values);
    return res.rows[0];
  } catch (error) {
    console.error('Database error:', error.message);
    throw new Error(`Failed to add record to table ${table}: ${error.message}`);
  } finally {
    client.release();
  }
}

/**
 * Fetch all rows from a table
 * @param {string} table - Table name
 * @returns {Array} Array of row objects
 */
export async function fetchTableRows(table) {
  const client = await getPool().connect();
  try {
    // Validate table name to prevent SQL injection
    if (!table || typeof table !== 'string' || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(table)) {
      throw new Error('Invalid table name');
    }
    
    const res = await client.query(`SELECT * FROM "${table}"`);
    return res.rows;
  } catch (error) {
    console.error('Database error:', error.message);
    throw new Error(`Failed to fetch data from table ${table}: ${error.message}`);
  } finally {
    client.release();
  }
}

/**
 * Test database connection
 * @returns {boolean} True if connection successful, false otherwise
 */
export async function testConnection() {
  try {
    const client = await getPool().connect();
    await client.query('SELECT NOW()');
    client.release();
    return true;
  } catch (error) {
    console.error('Database connection failed:', error.message);
    return false;
  }
}