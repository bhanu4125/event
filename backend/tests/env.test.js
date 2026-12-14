import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnv } from '../src/utils/env.js';

test('validateEnv requires JWT_SECRET and MONGODB_URI in production', () => {
  const result = validateEnv({ NODE_ENV: 'production' });
  assert.equal(result.valid, false);
  assert.equal(result.errors.length, 2);
});

test('validateEnv passes in production when required vars are present', () => {
  const result = validateEnv({
    NODE_ENV: 'production',
    JWT_SECRET: 'super-secret',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/eventra',
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
});

test('validateEnv emits warning in development when JWT_SECRET is omitted', () => {
  const result = validateEnv({ NODE_ENV: 'development' });
  assert.equal(result.valid, true);
  assert.equal(result.warnings.length, 1);
});

