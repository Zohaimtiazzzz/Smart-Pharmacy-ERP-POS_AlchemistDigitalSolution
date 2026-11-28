// Applies db/schema.sql and pending migrations.
const fs = require('fs');
const path = require('path');
const { pool } = require('./db');

(async () => {
  const reset = process.argv.includes('--reset');
  const client = await pool.connect();

  try {
    if (reset) {
      await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
      console.log('Schema reset.');
    }

    const exists = await client.query("SELECT to_regclass('public.roles') AS t");

    if (!exists.rows[0].t) {
      const schema = fs.readFileSync(path.join(__dirname, 'db', 'schema.sql'), 'utf8');
      await client.query(schema);
      console.log('Applied db/schema.sql');
    }

    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);

    const dir = path.join(__dirname, 'db', 'migrations');
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort();

    for (const f of files) {
      const done = await client.query(
        'SELECT 1 FROM schema_migrations WHERE name = $1', [f]
      );
      if (done.rows[0]) continue;

      await client.query('BEGIN');
      try {
        const sql = fs.readFileSync(path.join(dir, f), 'utf8');
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [f]);
        await client.query('COMMIT');
        console.log(`Applied migration ${f}`);
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      }
    }

    console.log('Database is up to date.');
  } catch (e) {
    console.error('Migration failed:', e.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
})();
