// features/auth/auth.queries.js
// Database queries for authentication — finding users by email, creating accounts.

const db = require('../../db/pool');

const authQueries = {
  findUserByEmail: async (email) => {
    const { rows } = await db.query(
      `SELECT id, email, password_hash, display_name, is_active
       FROM users WHERE email = $1`,
      [email]
    );
    return rows[0] || null;
  },

  findUserById: async (id) => {
    const { rows } = await db.query(
      `SELECT id, email, display_name, bio, avatar_url,
              neighborhood, city, state,
              ST_X(location::geometry) AS longitude,
              ST_Y(location::geometry) AS latitude,
              reputation_score, exchange_count,
              email_verified, created_at
       FROM users WHERE id = $1 AND is_active = TRUE`,
      [id]
    );
    return rows[0] || null;
  },

  createUser: async ({ email, passwordHash, displayName }) => {
    const { rows } = await db.query(
      `INSERT INTO users (email, password_hash, display_name)
       VALUES ($1, $2, $3)
       RETURNING id, email, display_name, created_at`,
      [email, passwordHash, displayName]
    );
    return rows[0];
  },

  emailExists: async (email) => {
    const { rows } = await db.query(
      `SELECT 1 FROM users WHERE email = $1`,
      [email]
    );
    return rows.length > 0;
  },
};

module.exports = authQueries;