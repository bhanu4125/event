export const formatRequestLog = ({ method, path, statusCode, durationMs, requestId }) =>
  JSON.stringify({
    level: statusCode >= 500 ? 'error' : statusCode >= 400 ? 'warn' : 'info',
    method,
    path,
    statusCode,
    durationMs,
    requestId: requestId || null,
    timestamp: new Date().toISOString(),
  });

export const createRequestLogger = (sink = console.log) => (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const durationMs = Date.now() - start;
    sink(
      formatRequestLog({
        method: req.method,
        path: req.originalUrl || req.url,
        statusCode: res.statusCode,
        durationMs,
        requestId: req.requestId,
      })
    );
  });
  next();
};
