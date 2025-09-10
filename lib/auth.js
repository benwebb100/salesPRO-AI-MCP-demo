export const authMiddleware = (req, res, next) => {
  // Skip auth for health check
  if (req.path === '/health') {
    return next();
  }

  const apiKey = req.headers['x-api-key'];
  const expectedKey = process.env.MCP_API_KEY;

  if (!apiKey || apiKey !== expectedKey) {
    return res.status(401).json({
      error: 'unauthorized',
      message: 'Invalid or missing X-API-Key header'
    });
  }

  next();
};
