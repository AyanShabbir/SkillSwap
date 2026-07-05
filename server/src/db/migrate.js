// db/migrate.js
// Runs SQL migration files in order.
//
// This is intentionally simple — we're not using a migration library.
// The migrations live in /db/migrations/ and are numbered: 001_, 002_, etc.
// We track which ones have run in a simple migrations table.

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config({ path: path.join(__dirname, '../../../.env') });

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME     || 'skillswap',
  user:     process.env.DB_USER     || 'skillswap',
  password: process.env.DB_PASSWORD,
});

const MIGRATIONS_DIR = path.join(__dirname, '../../../db/migrations');

async function runMigrations() {
  const client = await pool.connect();

  try {
    // Create the tracking table if it doesn't exist yet
    await client.query(`
      CREATE TABLE IF NOT EXISTS _migrations (
        filename   TEXT PRIMARY KEY,
        ran_at     TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    // Get list of already-run migrations
    const { rows: completedMigrations } = await client.query(
      'SELECT filename FROM _migrations ORDER BY filename'
    );
    const completed = new Set(completedMigrations.map(r => r.filename));

    // Find and sort migration files
    const migrationFiles = fs.readdirSync(MIGRATIONS_DIR)
      .filter(f => f.endsWith('.sql'))
      .sort();  // Alphabetical sort = numerical order with our 001_ naming

    let ranCount = 0;

    for (const filename of migrationFiles) {
      if (completed.has(filename)) {
        console.log(`  ⏭  ${filename} (already run)`);
        continue;
      }

      console.log(`  ▶  Running ${filename}...`);
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, filename), 'utf8');

      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO _migrations (filename) VALUES ($1)', [filename]);
        await client.query('COMMIT');
        console.log(`  ✅ ${filename}`);
        ranCount++;
      } catch (err) {
        await client.query('ROLLBACK');
        console.error(`  ❌ ${filename} failed:`, err.message);
        throw err;
      }
    }

    if (ranCount === 0) {
      console.log('Database is up to date — no new migrations to run.');
    } else {
      console.log(`\nRan ${ranCount} migration${ranCount === 1 ? '' : 's'} successfully.`);
    }

  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});