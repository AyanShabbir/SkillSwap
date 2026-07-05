// app.js
// Express application setup.

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const skillRoutes    = require('./features/skills/skills.routes');
const authRoutes     = require('./features/auth/auth.routes');
const userRoutes     = require('./features/users/users.routes');
const exchangeRoutes = require('./features/exchanges/exchanges.routes');
const chatRoutes     = require('./features/chat/chat.routes');
const { globalErrorHandler, notFoundHandler } = require('./middleware/errors');

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json({ limit: '10kb' }));

const standardLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', standardLimiter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth',      authRoutes);
app.use('/api/users',     userRoutes);
app.use('/api/skills',    skillRoutes);
app.use('/api/exchanges', exchangeRoutes);
app.use('/api/chat',      chatRoutes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;