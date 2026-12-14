import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatApiError,
  isAuthError,
  isRateLimitError,
} from '../src/utils/errorMessages.js';

test('formatApiError maps HTTP status codes to clear user messages', () => {
  assert.ok(formatApiError({ status: 429 }).includes('Too many requests'));
  assert.ok(formatApiError({ status: 500 }).includes('Server error'));
  assert.equal(formatApiError({ status: 400, message: 'Invalid date' }), 'Invalid date');
  assert.equal(formatApiError(null, 'Fallback'), 'Fallback');
});

test('isAuthError and isRateLimitError identify status codes accurately', () => {
  assert.equal(isAuthError({ status: 401 }), true);
  assert.equal(isAuthError({ response: { status: 403 } }), true);
  assert.equal(isAuthError({ status: 404 }), false);
  assert.equal(isRateLimitError({ status: 429 }), true);
  assert.equal(isRateLimitError({ status: 200 }), false);
});
