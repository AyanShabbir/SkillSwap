// features/users/users.queries.js

const db = require('../../db/pool');

const userQueries = {
  // Public profile — everything a visitor needs to see
  getPublicProfile: async (userId) => {
    const { rows } = await db.query(`
      SELECT
        u.id,
        u.display_name,
        u.bio,
        u.avatar_url,
        u.neighborhood,
        u.city,
        u.state,
        u.reputation_score,
        u.exchange_count,
        u.created_at,
        -- Reputation label so the UI doesn't have to figure out thresholds
        CASE
          WHEN u.reputation_score >= 100 THEN 'Community Pillar'
          WHEN u.reputation_score >= 40  THEN 'Trusted'
          WHEN u.reputation_score >= 10  THEN 'Established'
          ELSE 'New Member'
        END AS reputation_label
      FROM users u
      WHERE u.id = $1 AND u.is_active = TRUE
    `, [userId]);

    return rows[0] || null;
  },

  // Get a user's reviews (the ones left for them by others)
  getUserReviews: async (userId) => {
    const { rows } = await db.query(`
      SELECT
        r.id,
        r.rating,
        r.comment,
        r.created_at,
        u.id           AS reviewer_id,
        u.display_name AS reviewer_name,
        u.avatar_url   AS reviewer_avatar
      FROM reviews r
      JOIN users u ON u.id = r.reviewer_id
      WHERE r.reviewed_id = $1
      ORDER BY r.created_at DESC
      LIMIT 20
    `, [userId]);

    return rows;
  },

  // Update profile fields. Only touches what's provided.
  updateProfile: async (userId, { displayName, bio, avatarUrl, neighborhood, city, state }) => {
    const { rows } = await db.query(`
      UPDATE users SET
        display_name = COALESCE($2, display_name),
        bio          = COALESCE($3, bio),
        avatar_url   = COALESCE($4, avatar_url),
        neighborhood = COALESCE($5, neighborhood),
        city         = COALESCE($6, city),
        state        = COALESCE($7, state)
      WHERE id = $1
      RETURNING id, display_name, bio, avatar_url, neighborhood, city, state
    `, [userId, displayName, bio, avatarUrl, neighborhood, city, state]);

    return rows[0];
  },

  // Update the user's location (stored as PostGIS point)
  updateLocation: async (userId, { longitude, latitude, neighborhood, city, state }) => {
    const { rows } = await db.query(`
      UPDATE users SET
        location     = ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography,
        neighborhood = COALESCE($4, neighborhood),
        city         = COALESCE($5, city),
        state        = COALESCE($6, state)
      WHERE id = $1
      RETURNING id, neighborhood, city, state,
                ST_X(location::geometry) AS longitude,
                ST_Y(location::geometry) AS latitude
    `, [userId, longitude, latitude, neighborhood, city, state]);

    return rows[0];
  },

  // Bump reputation score after a completed exchange + positive review
  addReputationPoints: async (userId, points) => {
    await db.query(`
      UPDATE users
      SET reputation_score = reputation_score + $2
      WHERE id = $1
    `, [userId, points]);
  },

  incrementExchangeCount: async (userId) => {
    await db.query(`
      UPDATE users SET exchange_count = exchange_count + 1 WHERE id = $1
    `, [userId]);
  },
};

module.exports = userQueries;