// socket/chatHandler.js
// Real-time chat using Socket.io.
//
// Architecture:
//   - Each conversation gets its own Socket.io "room" (by conversation ID)
//   - Users join a room when they open a conversation
//   - Messages are saved to the database AND emitted to the room in real time
//   - If someone is offline, they'll see messages when they reconnect (from the DB)
//
// We authenticate socket connections with the same JWT tokens as the REST API.

const jwt = require('jsonwebtoken');
const db = require('../db/pool');

// Authenticate socket connections before anything else.
// Rejects connections without a valid token.
function authenticateSocket(socket, next) {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error('Authentication required'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = payload.userId;
    socket.userEmail = payload.email;
    next();
  } catch {
    next(new Error('Invalid or expired token'));
  }
}

function registerChatHandlers(io) {
  // Apply auth middleware to all socket connections
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log(`Socket connected: user ${socket.userId}`);

    // Join a conversation room.
    // We verify the user is actually a participant before letting them in.
    socket.on('join_conversation', async ({ conversationId }) => {
      try {
        const { rows } = await db.query(`
          SELECT id FROM conversations
          WHERE id = $1
            AND (participant_a_id = $2 OR participant_b_id = $2)
        `, [conversationId, socket.userId]);

        if (rows.length === 0) {
          socket.emit('error', { message: 'Conversation not found or access denied.' });
          return;
        }

        socket.join(conversationId);
        socket.emit('joined_conversation', { conversationId });

        // Send recent message history so they're caught up
        const { rows: recentMessages } = await db.query(`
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
          ORDER BY m.created_at DESC
          LIMIT 50
        `, [conversationId]);

        // Send in chronological order (we fetched DESC for the LIMIT efficiency)
        socket.emit('message_history', {
          conversationId,
          messages: recentMessages.reverse(),
        });

        // Mark messages from the other person as read now that this user is here
        await db.query(`
          UPDATE messages
          SET is_read = TRUE
          WHERE conversation_id = $1 AND sender_id != $2 AND is_read = FALSE
        `, [conversationId, socket.userId]);

      } catch (err) {
        console.error('Error joining conversation:', err);
        socket.emit('error', { message: 'Failed to join conversation.' });
      }
    });

    // Send a message.
    socket.on('send_message', async ({ conversationId, content }) => {
      if (!content?.trim()) return;  // Ignore empty messages

      try {
        // Verify they're still a participant (tokens are long-lived, membership isn't)
        const { rows: [conversation] } = await db.query(`
          SELECT id FROM conversations
          WHERE id = $1
            AND (participant_a_id = $2 OR participant_b_id = $2)
        `, [conversationId, socket.userId]);

        if (!conversation) {
          socket.emit('error', { message: 'Not authorized to send messages here.' });
          return;
        }

        // Save to database first — if the emit fails, message isn't lost
        const { rows: [message] } = await db.query(`
          INSERT INTO messages (conversation_id, sender_id, content)
          VALUES ($1, $2, $3)
          RETURNING id, content, created_at, sender_id
        `, [conversationId, socket.userId, content.trim()]);

        // Update the conversation's last_message_at for sorting in the inbox
        await db.query(`
          UPDATE conversations
          SET last_message_at = NOW()
          WHERE id = $1
        `, [conversationId]);

        // Get sender info to include in the event
        const { rows: [sender] } = await db.query(`
          SELECT display_name, avatar_url FROM users WHERE id = $1
        `, [socket.userId]);

        const outgoingMessage = {
          ...message,
          sender_name:   sender.display_name,
          sender_avatar: sender.avatar_url,
        };

        // Emit to everyone in the room (including the sender, for consistency)
        io.to(conversationId).emit('new_message', {
          conversationId,
          message: outgoingMessage,
        });

      } catch (err) {
        console.error('Error sending message:', err);
        socket.emit('error', { message: 'Failed to send message. Please try again.' });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: user ${socket.userId}`);
    });
  });
}

module.exports = { registerChatHandlers };