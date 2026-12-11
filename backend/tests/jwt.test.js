import test from 'node:test';
import assert from 'node:assert/strict';
import { signAuthToken, verifyAuthToken } from '../src/utils/jwt.js';

test('signAuthToken and verifyAuthToken round-trip userId', () => {
  const token = signAuthToken('user-123', '1h');
  const decoded = verifyAuthToken(token);
  assert.equal(decoded.id, 'user-123');
});

test('verifyAuthToken throws on tampered token', () => {
  const token = signAuthToken('user-123', '1h');
  assert.throws(() => verifyAuthToken(`${token}tampered`));
});

