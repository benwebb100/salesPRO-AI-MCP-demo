const redactSensitiveData = (obj) => {
  if (typeof obj !== 'object' || obj === null) return obj;
  
  const redacted = { ...obj };
  const sensitiveKeys = ['x-api-key', 'to', 'customer_phone', 'email'];
  
  for (const key of sensitiveKeys) {
    if (redacted[key]) {
      redacted[key] = '[REDACTED]';
    }
  }
  
  return redacted;
};

export const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      headers: redactSensitiveData(req.headers),
      body: req.method === 'POST' ? redactSensitiveData(req.body) : undefined
    };
    
    console.log(JSON.stringify(logData, null, 2));
  });
  
  next();
};
