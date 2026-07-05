// db/seed.js
// Runs seed files against the database.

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

const SEEDS_DIR = path.join(__dirname, '../../../db/seeds');

async function runSeeds() {
  const client = await pool.connect();

  try {
    const seedFiles = fs.readdirSync(SEEDS_DIR)
      .filter(f => f.endsWith('.sql'))
      .sort();

    for (const filename of seedFiles) {
      console.log(`  ▶  Seeding ${filename}…`);
      const sql = fs.readFileSync(path.join(SEEDS_DIR, filename), 'utf8');
      await client.query(sql);
      console.log(`  ✅ ${filename}`);
    }

    console.log('\nSeeding complete. Database has dev data ready.');

  } finally {
    client.release();
    await pool.end();
  }
}

runSeeds().catch(err => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});