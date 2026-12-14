import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeString,
  sanitizeEmail,
  sanitizeStringArray,
  parseBooleanFlag,
  parsePositiveInt,
  sanitizeEventFilters,
} from '../src/utils/sanitizers.js';

test('sanitizeString trims and truncates to maxLength', () => {
  assert.equal(sanitizeString('  hello world  ', 5), 'hello');
  assert.equal(sanitizeString(null), '');
});

test('sanitizeEmail lowercases and trims email', () => {
  assert.equal(sanitizeEmail('  User@Eventra.EDU '), 'user@eventra.edu');
});

test('sanitizeStringArray deduplicates, trims, and caps item count', () => {
  const result = sanitizeStringArray([' AI ', 'AI', '', 'ML', 'Web'], 2);
  assert.deepEqual(result, ['AI', 'ML']);
  assert.deepEqual(sanitizeStringArray('not-an-array'), []);
});

test('parseBooleanFlag and parsePositiveInt handle string and invalid inputs', () => {
  assert.equal(parseBooleanFlag('true'), true);
  assert.equal(parseBooleanFlag('false', true), false);
  assert.equal(parseBooleanFlag('invalid', true), true);
  assert.equal(parsePositiveInt('-5', 1), 1);
  assert.equal(parsePositiveInt('200', 9, 50), 50);
});

test('sanitizeEventFilters normalizes query parameters', () => {
  const filters = sanitizeEventFilters({ search: '  Hack  ', page: '-1', limit: '100' });
  assert.equal(filters.search, 'Hack');
  assert.equal(filters.page, 1);
  assert.equal(filters.limit, 50);
  assert.equal(filters.category, 'All');
});
