import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatEventDate,
  formatDateTime,
  formatRelativeTime,
} from '../src/utils/dateUtils.js';

test('formatEventDate and formatDateTime handle empty and valid inputs', () => {
  assert.equal(formatEventDate(''), '');
  assert.equal(formatDateTime(null), '');
  assert.ok(formatEventDate('2027-04-15T10:00:00Z').length > 0);
  assert.ok(formatDateTime('2027-04-15T10:00:00Z').length > 0);
});

test('formatRelativeTime formats recent and older timestamps', () => {
  assert.equal(formatRelativeTime(new Date().toISOString()), 'Just now');
  assert.equal(formatRelativeTime(new Date(Date.now() - 5 * 60000).toISOString()), '5m ago');
  assert.equal(formatRelativeTime(new Date(Date.now() - 3 * 3600000).toISOString()), '3h ago');
  assert.equal(formatRelativeTime(new Date(Date.now() - 2 * 86400000).toISOString()), '2d ago');
});

