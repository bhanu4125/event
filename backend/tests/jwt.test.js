import test from 'node:test';
import assert from 'node:assert/strict';
import { getJwtSecret, signAuthToken, verifyAuthToken } from '../src/utils/jwt.js';

test('signAuthToken and verifyAuthToken round-trip userId', () => {
  const token = signAuthToken('user-123', '1h');
  const decoded = verifyAuthToken(token);
  assert.equal(decoded.id, 'user-123');
});

test('verifyAuthToken throws on tampered token', () => {
  const token = signAuthToken('user-123', '1h');
  assert.throws(() => verifyAuthToken(`${token}tampered`));
});

test('getJwtSecret throws in production when JWT_SECRET is missing', () => {
  const prevEnv = process.env.NODE_ENV;
  const prevSecret = process.env.JWT_SECRET;
  process.env.NODE_ENV = 'production';
  delete process.env.JWT_SECRET;
  try {
    assert.throws(() => getJwtSecret(), /JWT_SECRET/);
  } finally {
    process.env.NODE_ENV = prevEnv;
    if (prevSecret !== undefined) process.env.JWT_SECRET = prevSecret;
  }
});

