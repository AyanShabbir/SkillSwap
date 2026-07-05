// db/pool.js
// Single shared connection pool for the whole app.
//
// Why a pool and not a single connection? Postgres handles concurrent queries
// better this way — each request gets a connection from the pool, uses it,
// returns it. We set the max pretty conservatively so we don't overwhelm
// a small Postgres instance.

const { Pool } = require('pg');

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME     || 'skillswap',
  user:     process.env.DB_USER     || 'skillswap',
  password: process.env.DB_PASSWORD,
  max: 10,                 // max connections in pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Fail loudly on startup if the database isn't reachable.
// Better to crash immediately than to serve requests that silently fail.
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Could not connect to PostgreSQL:', err.message);
    console.error('   Is your database running? Check your .env and docker-compose.yml');
    process.exit(1);
  }
  console.log('✅ Connected to PostgreSQL');
  release();
});

// Convenience wrapper so we can do: const { rows } = await db.query(...)
// without importing pool everywhere and calling pool.query each time.
const db = {
  query: (text, params) => pool.query(text, params),
  
  // For transactions — get a dedicated client, run queries, release it
  getClient: () => pool.connect(),
};

module.exports = db;