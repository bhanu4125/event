import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { formatRequestLog, createRequestLogger } from '../src/middleware/requestLogger.js';

test('formatRequestLog assigns log level based on HTTP status code', () => {
  const okLog = JSON.parse(formatRequestLog({ method: 'GET', path: '/api/health', statusCode: 200, durationMs: 5, requestId: 'r1' }));
  assert.equal(okLog.level, 'info');
  assert.equal(okLog.requestId, 'r1');

  const warnLog = JSON.parse(formatRequestLog({ method: 'POST', path: '/api/auth/login', statusCode: 401, durationMs: 8 }));
  assert.equal(warnLog.level, 'warn');

  const errLog = JSON.parse(formatRequestLog({ method: 'GET', path: '/api/fail', statusCode: 500, durationMs: 12 }));
  assert.equal(errLog.level, 'error');
});

test('createRequestLogger emits structured log on response finish', () => {
  const logs = [];
  const middleware = createRequestLogger((line) => logs.push(JSON.parse(line)));
  const req = { method: 'GET', originalUrl: '/api/events/public', requestId: 'req-42' };
  const res = new EventEmitter();
  res.statusCode = 200;

  let nextCalled = false;
  middleware(req, res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);

  res.emit('finish');
  assert.equal(logs.length, 1);
  assert.equal(logs[0].path, '/api/events/public');
  assert.equal(logs[0].requestId, 'req-42');
});
