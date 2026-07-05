// middleware/auth.js
// JWT authentication middleware.
//
// Tokens are issued on login and expected in the Authorization header:
//   Authorization: Bearer <token>
//
// We intentionally keep tokens short-lived (24h) and don't implement refresh tokens
// in this first version — the tradeoff is users log in more often, but we don't
// have to manage token revocation complexity.

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error('❌ JWT_SECRET environment variable is not set. This is required.');
  process.exit(1);
}

// Attach user info to the request if a valid token is present.
// Call requireAuth on routes that must be authenticated.
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  const token = authHeader.slice(7);  // Remove "Bearer " prefix

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = {
      id:    payload.userId,
      email: payload.email,
    };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Session expired. Please log in again.' });
    }
    return res.status(401).json({ error: 'Invalid authentication token.' });
  }
}

// For routes where auth is optional — attaches user if token present, continues either way.
// Useful for showing "connect with this person" vs "log in to connect" on the skill detail page.
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (authHeader?.startsWith('Bearer ')) {
    try {
      const token = authHeader.slice(7);
      const payload = jwt.verify(token, JWT_SECRET);
      req.user = { id: payload.userId, email: payload.email };
    } catch {
      // Invalid token — just continue without user context
    }
  }

  next();
}

function createToken(userId, email) {
  return jwt.sign(
    { userId, email },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

module.exports = { requireAuth, optionalAuth, createToken };