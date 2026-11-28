const { Pool, types } = require('pg');
const config = require('./config');

// DATE columns stay as 'YYYY-MM-DD' strings (avoids timezone shifts); NUMERIC and BIGINT become numbers.
types.setTypeParser(1082, (v) => v);
types.setTypeParser(1700, (v) => parseFloat(v));
types.setTypeParser(20, (v) => parseInt(v, 10));

const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: config.dbSsl ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => console.error('Unexpected PostgreSQL pool error:', err.message));

const query = (text, params) => pool.query(text, params);

// Runs fn(client) inside BEGIN/COMMIT; rolls back on any error.
async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch (_) { /* ignore */ }
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, query, withTransaction };
