// features/auth/auth.controller.js
// Registration, login, and "who am I" endpoint.

const bcrypt = require('bcrypt');
const authQueries = require('./auth.queries');
const { createToken } = require('../../middleware/auth');

// How many bcrypt rounds. 12 is a solid balance of security vs speed.
// Increasing this makes brute-force harder but login slower.
const BCRYPT_ROUNDS = 12;

const authController = {
  // POST /api/auth/register
  register: async (req, res) => {
    const { email, password, displayName } = req.body;

    if (!email?.trim() || !password || !displayName?.trim()) {
      return res.status(400).json({ error: 'Email, password, and display name are required.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    const emailLower = email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailLower)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const alreadyExists = await authQueries.emailExists(emailLower);
    if (alreadyExists) {
      return res.status(409).json({ error: 'An account with that email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const newUser = await authQueries.createUser({
      email: emailLower,
      passwordHash,
      displayName: displayName.trim(),
    });

    const token = createToken(newUser.id, newUser.email);

    res.status(201).json({
      token,
      user: {
        id:          newUser.id,
        email:       newUser.email,
        displayName: newUser.display_name,
      },
    });
  },

  // POST /api/auth/login
  login: async (req, res) => {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await authQueries.findUserByEmail(email.toLowerCase().trim());

    // We check password even if user doesn't exist (constant-time comparison)
    // to prevent user enumeration via timing attacks
    const passwordMatch = user
      ? await bcrypt.compare(password, user.password_hash)
      : await bcrypt.compare(password, '$2b$12$invalidhashfortimingreasons000000000000000000000');

    if (!user || !passwordMatch) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: 'This account has been deactivated.' });
    }

    const token = createToken(user.id, user.email);

    res.json({
      token,
      user: {
        id:          user.id,
        email:       user.email,
        displayName: user.display_name,
      },
    });
  },

  // GET /api/auth/me — returns the logged-in user's full profile
  getMe: async (req, res) => {
    const user = await authQueries.findUserById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ user });
  },
};

module.exports = authController;