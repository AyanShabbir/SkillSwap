// middleware/errors.js
// Centralized error handling.
//
// Express async error handling is famously annoying — you have to wrap every
// async route handler or unhandled promise rejections crash the process.
// catchAsync does that wrapping so routes stay clean.

// Wraps an async route handler so errors are forwarded to Express's error handler.
// Usage: router.get('/path', catchAsync(myController.myMethod))
function catchAsync(fn) {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}

// Global error handler — must be registered last in app.js
function globalErrorHandler(err, req, res, next) {
  // Log the full error server-side (we want this detail in our logs)
  console.error(`[${new Date().toISOString()}] Error on ${req.method} ${req.path}:`);
  console.error(err);

  // PostgreSQL unique constraint violations (duplicate email, etc.)
  if (err.code === '23505') {
    return res.status(409).json({ error: 'That already exists. Try something different.' });
  }

  // PostgreSQL foreign key violations
  if (err.code === '23503') {
    return res.status(400).json({ error: 'Referenced record does not exist.' });
  }

  // Don't leak stack traces or internal details to clients in production
  const isDev = process.env.NODE_ENV === 'development';

  res.status(err.status || 500).json({
    error: err.message || 'Something went wrong. Please try again.',
    ...(isDev && { stack: err.stack }),
  });
}

// Simple 404 handler for unmatched routes
function notFoundHandler(req, res) {
  res.status(404).json({ error: `No route found for ${req.method} ${req.path}` });
}

module.exports = { catchAsync, globalErrorHandler, notFoundHandler };