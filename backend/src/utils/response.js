export const sendSuccess = (res, data, message = '', statusCode = 200) => {
  const payload = { success: true };
  if (message) payload.message = message;
  if (data !== undefined) payload.data = data;
  return res.status(statusCode).json(payload);
};

export const sendError = (res, message = 'Internal Server Error', statusCode = 500, extra = {}) =>
  res.status(statusCode).json({
    success: false,
    message,
    ...extra,
  });

