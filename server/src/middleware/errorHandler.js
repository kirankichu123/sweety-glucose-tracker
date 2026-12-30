function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Handle malformed JSON request bodies gracefully.
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }

  const status = err.status || err.statusCode || 500;
  const message =
    status >= 500 ? 'Internal server error.' : err.message || 'Request failed.';

  if (status >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[error]', err);
  }

  return res.status(status).json({ error: message });
}

module.exports = errorHandler;
