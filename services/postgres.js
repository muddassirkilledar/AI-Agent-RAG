import pkg from "pg";
const { Pool } = pkg;

let pool = null;

function getPool() {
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

// Test database connection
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
