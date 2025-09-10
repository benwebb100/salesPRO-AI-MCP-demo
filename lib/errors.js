export const badRequest = (message, details = null) => {
  const error = {
    error: 'invalid_args',
    message
  };
  
  if (details) {
    error.details = details;
  }
  
  return error;
};

export const internalError = (message) => ({
  error: 'internal_error',
  message
});

export const gatewayTimeout = (message = 'Provider request timed out') => ({
  error: 'gateway_timeout',
  message
});
