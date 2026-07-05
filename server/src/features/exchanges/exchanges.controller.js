// features/exchanges/exchanges.controller.js

const exchangeQueries = require('./exchanges.queries');
const userQueries = require('../users/users.queries');
const db = require('../../db/pool');

const exchangesController = {
  // POST /api/exchanges — propose a swap
  propose: async (req, res) => {
    const { responderId, offerId, requestId, agreedTerms } = req.body;

    if (!responderId) {
      return res.status(400).json({ error: 'responderId is required.' });
    }

    if (responderId === req.user.id) {
      return res.status(400).json({ error: "You can't propose an exchange with yourself." });
    }

    const { exchange, conversationId } = await exchangeQueries.createExchange({
      initiatorId: req.user.id,
      responderId,
      offerId:     offerId || null,
      requestId:   requestId || null,
      agreedTerms: agreedTerms?.trim() || null,
    });

    res.status(201).json({ exchange, conversationId });
  },

  // GET /api/exchanges — all exchanges for the logged-in user (their inbox)
  getMyExchanges: async (req, res) => {
    const exchanges = await exchangeQueries.findExchangesForUser(req.user.id);
    res.json({ exchanges });
  },

  // GET /api/exchanges/:id
  getById: async (req, res) => {
    const exchange = await exchangeQueries.findExchangeById(req.params.id);

    if (!exchange) {
      return res.status(404).json({ error: 'Exchange not found.' });
    }

    // Only participants can see an exchange
    const isParticipant = exchange.initiator_id === req.user.id ||
                          exchange.responder_id === req.user.id;
    if (!isParticipant) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    res.json({ exchange });
  },

  // PATCH /api/exchanges/:id/status
  updateStatus: async (req, res) => {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'status is required.' });
    }

    const updated = await exchangeQueries.updateStatus(req.params.id, req.user.id, status);

    if (!updated) {
      return res.status(400).json({
        error: 'Could not update status. Check that the exchange exists and the transition is valid.',
      });
    }

    // When an exchange completes, give both users credit
    if (status === 'completed') {
      await exchangeQueries.recordCompletion(updated.initiator_id, updated.responder_id);
      // Base reputation points for completing any exchange
      await userQueries.addReputationPoints(updated.initiator_id, 5);
      await userQueries.addReputationPoints(updated.responder_id, 5);
    }

    res.json({ exchange: updated });
  },

  // POST /api/exchanges/:id/review — leave a review after completion
  leaveReview: async (req, res) => {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }

    const exchange = await exchangeQueries.findExchangeById(req.params.id);

    if (!exchange) {
      return res.status(404).json({ error: 'Exchange not found.' });
    }

    if (exchange.status !== 'completed') {
      return res.status(400).json({ error: 'Reviews can only be left after an exchange completes.' });
    }

    const isParticipant = exchange.initiator_id === req.user.id ||
                          exchange.responder_id === req.user.id;
    if (!isParticipant) {
      return res.status(403).json({ error: 'You were not part of this exchange.' });
    }

    // The person being reviewed is the other participant
    const reviewedId = exchange.initiator_id === req.user.id
      ? exchange.responder_id
      : exchange.initiator_id;

    const { rows: [review] } = await db.query(`
      INSERT INTO reviews (exchange_id, reviewer_id, reviewed_id, rating, comment)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [exchange.id, req.user.id, reviewedId, rating, comment?.trim() || null]);

    // Add reputation based on rating (5★ = 10pts, 4★ = 7pts, 3★ = 4pts, below = 1pt)
    const reputationPoints = rating >= 5 ? 10 : rating >= 4 ? 7 : rating >= 3 ? 4 : 1;
    await userQueries.addReputationPoints(reviewedId, reputationPoints);

    res.status(201).json({ review });
  },
};

module.exports = exchangesController;