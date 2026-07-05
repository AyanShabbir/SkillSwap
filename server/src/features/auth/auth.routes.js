// features/auth/auth.routes.js

const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const { requireAuth } = require('../../middleware/auth');
const { catchAsync } = require('../../middleware/errors');
const rateLimit = require('express-rate-limit');

// Stricter rate limit on auth endpoints to slow down brute-force attempts
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 10,
  message: { error: 'Too many attempts. Please wait 15 minutes before trying again.' },
});

router.post('/register', authLimiter, catchAsync(authController.register));
router.post('/login',    authLimiter, catchAsync(authController.login));
router.get('/me',        requireAuth, catchAsync(authController.getMe));

module.exports = router;