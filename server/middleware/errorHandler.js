function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // eslint-disable-next-line no-console
  console.error('[Traveloop Error]', {
    status,
    message,
    path: req.originalUrl,
  });

  res.status(status).json({
    error: {
      message,
    },
  });
}

module.exports = { errorHandler };

