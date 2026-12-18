const notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });

// Central error handler: every error leaves the API as { message, errors? }
const errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid ID format' });
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation failed',
      errors: Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })),
    });
  }
  if (err.code === 11000) return res.status(409).json({ message: 'Email already registered' });
  if (process.env.NODE_ENV !== 'test') console.error(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Internal server error' });
};

module.exports = { notFound, errorHandler };
