import test from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter } from '../src/middleware/rateLimit.js';

const createMockRes = () => ({
  statusCode: 200,
  headers: {},
  body: null,
  setHeader(key, value) {
    this.headers[key] = value;
  },
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.body = payload;
    return this;
  },
});

test('createRateLimiter blocks requests exceeding max within window', () => {
  const limiter = createRateLimiter({ windowMs: 60000, max: 2 });
  const req = { ip: '127.0.0.1' };

  let passed = 0;
  for (let i = 0; i < 2; i += 1) {
    const res = createMockRes();
    limiter(req, res, () => {
      passed += 1;
    });
  }
  assert.equal(passed, 2);

  const blockedRes = createMockRes();
  let blockedNext = false;
  limiter(req, blockedRes, () => {
    blockedNext = true;
  });

  assert.equal(blockedNext, false);
  assert.equal(blockedRes.statusCode, 429);
  assert.ok(blockedRes.headers['Retry-After']);
});

