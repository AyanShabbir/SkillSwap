// features/exchanges/exchanges.queries.js
// The exchange is the core unit of value in SkillSwap — two people agreeing to trade.

const db = require('../../db/pool');

const exchangeQueries = {
  // Propose a new exchange — the initiating message in a swap
  createExchange: async ({ initiatorId, responderId, offerId, requestId, agreedTerms }) => {
    // We also create a conversation for them at the same time
    const client = await db.getClient();
    try {
      await client.query('BEGIN');

      const { rows: [exchange] } = await client.query(`
        INSERT INTO exchanges (initiator_id, responder_id, offer_id, request_id, agreed_terms)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `, [initiatorId, responderId, offerId, requestId, agreedTerms]);

      // Create a linked conversation for the exchange
      const { rows: [conversation] } = await client.query(`
        INSERT INTO conversations (exchange_id, participant_a_id, participant_b_id)
        VALUES ($1, $2, $3)
        RETURNING id
      `, [exchange.id, initiatorId, responderId]);

      await client.query('COMMIT');
      return { exchange, conversationId: conversation.id };

    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  findExchangeById: async (exchangeId) => {
    const { rows } = await db.query(`
      SELECT
        e.*,
        initiator.display_name AS initiator_name,
        initiator.avatar_url   AS initiator_avatar,
        responder.display_name AS responder_name,
        responder.avatar_url   AS responder_avatar,
        so.title AS offer_title,
        sr.title AS request_title,
        c.id     AS conversation_id
      FROM exchanges e
      JOIN users initiator ON initiator.id = e.initiator_id
      JOIN users responder ON responder.id = e.responder_id
      LEFT JOIN skill_offers   so ON so.id = e.offer_id
      LEFT JOIN skill_requests sr ON sr.id = e.request_id
      LEFT JOIN conversations  c  ON c.exchange_id = e.id
      WHERE e.id = $1
    `, [exchangeId]);

    return rows[0] || null;
  },

  // All exchanges involving a user (as either side)
  findExchangesForUser: async (userId) => {
    const { rows } = await db.query(`
      SELECT
        e.id,
        e.status,
        e.agreed_terms,
        e.initiated_at,
        e.completed_at,
        initiator.id           AS initiator_id,
        initiator.display_name AS initiator_name,
        initiator.avatar_url   AS initiator_avatar,
        responder.id           AS responder_id,
        responder.display_name AS responder_name,
        responder.avatar_url   AS responder_avatar,
        so.title AS offer_title,
        sr.title AS request_title,
        c.id     AS conversation_id,
        -- Include unread message count for the inbox badge
        (
          SELECT COUNT(*) FROM messages m
          WHERE m.conversation_id = c.id
            AND m.sender_id != $1
            AND m.is_read = FALSE
        ) AS unread_count
      FROM exchanges e
      JOIN users initiator ON initiator.id = e.initiator_id
      JOIN users responder ON responder.id = e.responder_id
      LEFT JOIN skill_offers   so ON so.id = e.offer_id
      LEFT JOIN skill_requests sr ON sr.id = e.request_id
      LEFT JOIN conversations  c  ON c.exchange_id = e.id
      WHERE (e.initiator_id = $1 OR e.responder_id = $1)
        AND e.status != 'cancelled'
      ORDER BY e.initiated_at DESC
    `, [userId]);

    return rows;
  },

  updateStatus: async (exchangeId, userId, newStatus) => {
    // Status transitions that make sense:
    // proposed  → accepted  (responder only)
    // accepted  → in_progress (either party)
    // in_progress → completed (either party)
    // any → cancelled (either party)

    const allowedTransitions = {
      accepted:    ['proposed'],
      in_progress: ['accepted'],
      completed:   ['in_progress'],
      cancelled:   ['proposed', 'accepted', 'in_progress'],
    };

    const allowed = allowedTransitions[newStatus];
    if (!allowed) {
      return { error: 'Invalid status.' };
    }

    const timestampField = newStatus === 'completed' ? ', completed_at = NOW()' :
                           newStatus === 'accepted'  ? ', accepted_at = NOW()'  : '';

    const { rows } = await db.query(`
      UPDATE exchanges
      SET status = $3 ${timestampField}
      WHERE id = $1
        AND (initiator_id = $2 OR responder_id = $2)
        AND status = ANY($4::text[])
      RETURNING *
    `, [exchangeId, userId, newStatus, allowed]);

    return rows[0] || null;
  },

  // Called when an exchange completes — bump both users' counts
  recordCompletion: async (initiatorId, responderId) => {
    await db.query(`
      UPDATE users
      SET exchange_count = exchange_count + 1
      WHERE id = ANY($1::uuid[])
    `, [[initiatorId, responderId]]);
  },
};

module.exports = exchangeQueries;