// features/skills/skills.queries.js

const db = require('../../db/pool');

const DEFAULT_SEARCH_RADIUS_MILES = 15;
const MILES_TO_METERS = 1609.34;

const skillQueries = {

  // When longitude/latitude are provided, sort by distance.
  // When they're not (user hasn't shared location), sort by recency instead.
  findOffersNearLocation: async ({ longitude, latitude, radiusMiles = DEFAULT_SEARCH_RADIUS_MILES, categoryId, searchText, limit = 20, offset = 0 }) => {
    const hasLocation = longitude !== undefined && latitude !== undefined;
    const radiusMeters = radiusMiles * MILES_TO_METERS;

    const conditions = [`so.is_active = TRUE`, `u.is_active = TRUE`];
    const params = [];
    let paramIndex = 1;

    if (hasLocation) {
      params.push(longitude, latitude, radiusMeters);
      conditions.push(`ST_DWithin(u.location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, $3)`);
      paramIndex = 4;
    }

    if (categoryId) {
      conditions.push(`so.category_id = $${paramIndex}`);
      params.push(categoryId);
      paramIndex++;
    }

    if (searchText) {
      conditions.push(`to_tsvector('english', so.title || ' ' || so.description) @@ plainto_tsquery('english', $${paramIndex})`);
      params.push(searchText);
      paramIndex++;
    }

    params.push(limit, offset);

    const distanceSelect = hasLocation
      ? `ROUND((ST_Distance(u.location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography) / ${MILES_TO_METERS})::numeric, 1) AS distance_miles`
      : `NULL AS distance_miles`;

    const orderBy = hasLocation ? 'distance_miles ASC, so.created_at DESC' : 'so.created_at DESC';

    const { rows } = await db.query(`
      SELECT
        so.id, so.title, so.description, so.tags, so.availability_type, so.created_at,
        sc.name AS category_name, sc.icon AS category_icon,
        u.id AS user_id, u.display_name AS user_name, u.avatar_url AS user_avatar,
        u.reputation_score, u.exchange_count, u.neighborhood, u.city,
        ${distanceSelect}
      FROM skill_offers so
      JOIN users u ON u.id = so.user_id
      LEFT JOIN skill_categories sc ON sc.id = so.category_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY ${orderBy}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, params);

    return rows;
  },

  findOfferById: async (offerId) => {
    const { rows } = await db.query(`
      SELECT
        so.*,
        sc.name AS category_name, sc.icon AS category_icon,
        u.id AS user_id, u.display_name AS user_name, u.bio AS user_bio,
        u.avatar_url AS user_avatar, u.reputation_score, u.exchange_count,
        u.neighborhood, u.city,
        CASE
          WHEN u.reputation_score >= 100 THEN 'Community Pillar'
          WHEN u.reputation_score >= 40  THEN 'Trusted'
          WHEN u.reputation_score >= 10  THEN 'Established'
          ELSE 'New Member'
        END AS reputation_label
      FROM skill_offers so
      JOIN users u ON u.id = so.user_id
      LEFT JOIN skill_categories sc ON sc.id = so.category_id
      WHERE so.id = $1 AND so.is_active = TRUE
    `, [offerId]);
    return rows[0] || null;
  },

  findOffersByUser: async (userId) => {
    const { rows } = await db.query(`
      SELECT so.*, sc.name AS category_name, sc.icon AS category_icon
      FROM skill_offers so
      LEFT JOIN skill_categories sc ON sc.id = so.category_id
      WHERE so.user_id = $1 AND so.is_active = TRUE
      ORDER BY so.created_at DESC
    `, [userId]);
    return rows;
  },

  createOffer: async ({ userId, categoryId, title, description, tags, availabilityType }) => {
    const { rows } = await db.query(`
      INSERT INTO skill_offers (user_id, category_id, title, description, tags, availability_type)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [userId, categoryId, title, description, tags, availabilityType]);
    return rows[0];
  },

  updateOffer: async (offerId, userId, { categoryId, title, description, tags, availabilityType }) => {
    const { rows } = await db.query(`
      UPDATE skill_offers SET
        category_id       = COALESCE($3, category_id),
        title             = COALESCE($4, title),
        description       = COALESCE($5, description),
        tags              = COALESCE($6, tags),
        availability_type = COALESCE($7, availability_type)
      WHERE id = $1 AND user_id = $2
      RETURNING *
    `, [offerId, userId, categoryId, title, description, tags, availabilityType]);
    return rows[0] || null;
  },

  deactivateOffer: async (offerId, userId) => {
    const { rows } = await db.query(`
      UPDATE skill_offers SET is_active = FALSE
      WHERE id = $1 AND user_id = $2
      RETURNING id
    `, [offerId, userId]);
    return rows[0] || null;
  },

  // Same pattern — location optional
  findRequestsNearLocation: async ({ longitude, latitude, radiusMiles = DEFAULT_SEARCH_RADIUS_MILES, categoryId, searchText, limit = 20, offset = 0 }) => {
    const hasLocation = longitude !== undefined && latitude !== undefined;
    const radiusMeters = radiusMiles * MILES_TO_METERS;

    const conditions = [`sr.is_active = TRUE`, `sr.is_fulfilled = FALSE`, `u.is_active = TRUE`];
    const params = [];
    let paramIndex = 1;

    if (hasLocation) {
      params.push(longitude, latitude, radiusMeters);
      conditions.push(`ST_DWithin(u.location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, $3)`);
      paramIndex = 4;
    }

    if (categoryId) {
      conditions.push(`sr.category_id = $${paramIndex}`);
      params.push(categoryId);
      paramIndex++;
    }

    if (searchText) {
      conditions.push(`to_tsvector('english', sr.title || ' ' || sr.description) @@ plainto_tsquery('english', $${paramIndex})`);
      params.push(searchText);
      paramIndex++;
    }

    params.push(limit, offset);

    const distanceSelect = hasLocation
      ? `ROUND((ST_Distance(u.location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography) / ${MILES_TO_METERS})::numeric, 1) AS distance_miles`
      : `NULL AS distance_miles`;

    const orderBy = hasLocation ? 'distance_miles ASC, sr.created_at DESC' : 'sr.created_at DESC';

    const { rows } = await db.query(`
      SELECT
        sr.id, sr.title, sr.description, sr.tags, sr.offering_in_exchange, sr.created_at,
        sc.name AS category_name, sc.icon AS category_icon,
        u.id AS user_id, u.display_name AS user_name, u.avatar_url AS user_avatar,
        u.reputation_score, u.neighborhood, u.city,
        ${distanceSelect}
      FROM skill_requests sr
      JOIN users u ON u.id = sr.user_id
      LEFT JOIN skill_categories sc ON sc.id = sr.category_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY ${orderBy}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, params);

    return rows;
  },

  createRequest: async ({ userId, categoryId, title, description, tags, offeringInExchange }) => {
    const { rows } = await db.query(`
      INSERT INTO skill_requests (user_id, category_id, title, description, tags, offering_in_exchange)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [userId, categoryId, title, description, tags, offeringInExchange]);
    return rows[0];
  },

  markRequestFulfilled: async (requestId, userId) => {
    const { rows } = await db.query(`
      UPDATE skill_requests SET is_fulfilled = TRUE
      WHERE id = $1 AND user_id = $2
      RETURNING id
    `, [requestId, userId]);
    return rows[0] || null;
  },

  getAllCategories: async () => {
    const { rows } = await db.query(`SELECT id, name, icon FROM skill_categories ORDER BY name`);
    return rows;
  },
};

module.exports = skillQueries;