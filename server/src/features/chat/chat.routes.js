// features/chat/chat.routes.js
// REST endpoints for chat — listing conversations and fetching history.
// Sending messages happens over Socket.io (see socket/chatHandler.js).

const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../middleware/auth');
const { catchAsync } = require('../../middleware/errors');
const db = require('../../db/pool');

router.use(requireAuth);

// GET /api/chat/conversations — list all conversations for the user
router.get('/conversations', catchAsync(async (req, res) => {
  const { rows } = await db.query(`
    SELECT
      c.id,
      c.last_message_at,
      c.exchange_id,
      -- The "other" participant from this user's perspective
      CASE
        WHEN c.participant_a_id = $1 THEN participant_b.id
        ELSE participant_a.id
      END AS other_user_id,
      CASE
        WHEN c.participant_a_id = $1 THEN participant_b.display_name
        ELSE participant_a.display_name
      END AS other_user_name,
      CASE
        WHEN c.participant_a_id = $1 THEN participant_b.avatar_url
        ELSE participant_a.avatar_url
      END AS other_user_avatar,
      -- Last message preview
      (
        SELECT content FROM messages
        WHERE conversation_id = c.id
        ORDER BY created_at DESC LIMIT 1
      ) AS last_message_preview,
      -- Unread count
      (
        SELECT COUNT(*) FROM messages m
        WHERE m.conversation_id = c.id
          AND m.sender_id != $1
          AND m.is_read = FALSE
      )::int AS unread_count
    FROM conversations c
    JOIN users participant_a ON participant_a.id = c.participant_a_id
    JOIN users participant_b ON participant_b.id = c.participant_b_id
    WHERE c.participant_a_id = $1 OR c.participant_b_id = $1
    ORDER BY COALESCE(c.last_message_at, c.created_at) DESC
  `, [req.user.id]);

  res.json({ conversations: rows });
}));

// GET /api/chat/conversations/:id/messages — message history (for page load / scroll back)
router.get('/conversations/:id/messages', catchAsync(async (req, res) => {
  // Verify user is a participant
  const { rows: [conversation] } = await db.query(`
    SELECT id FROM conversations
    WHERE id = $1 AND (participant_a_id = $2 OR participant_b_id = $2)
  `, [req.params.id, req.user.id]);

  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found.' });
  }

  const limit  = Math.min(parseInt(req.query.limit) || 50, 100);
  const before = req.query.before;  // cursor-based pagination — pass a message created_at

  const { rows: messages } = await db.query(`
    SELECT
      m.id,
      m.content,
      m.created_at,
      m.is_read,
      u.id           AS sender_id,
      u.display_name AS sender_name,
      u.avatar_url   AS sender_avatar
    FROM messages m
    JOIN users u ON u.id = m.sender_id
    WHERE m.conversation_id = $1
      ${before ? 'AND m.created_at < $3' : ''}
    ORDER BY m.created_at DESC
    LIMIT $2
  `, before ? [req.params.id, limit, before] : [req.params.id, limit]);

  // Mark as read while we're here
  await db.query(`
    UPDATE messages SET is_read = TRUE
    WHERE conversation_id = $1 AND sender_id != $2 AND is_read = FALSE
  `, [req.params.id, req.user.id]);

  res.json({ messages: messages.reverse() });  // chronological for the UI
}));

module.exports = router;