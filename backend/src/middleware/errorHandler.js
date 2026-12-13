export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
if (err.code !== 11000 && (!err.status || err.status >= 500)) {
  console.error(err);
}
  if (err.code === 11000) {
    return res.status(409).json({ message: 'An event with this event code already exists' });
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: err.message });
  }
  res.status(err.status || 500).json({
    message: err.status ? err.message : 'Internal server error'
  });
}
