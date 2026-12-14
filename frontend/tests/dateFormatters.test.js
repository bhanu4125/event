import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatEventDate,
  formatEventTime,
  isUpcomingEvent,
  formatRelativeTime,
  formatSeatSummary,
} from '../src/utils/dateFormatters.js';

test('formatEventDate handles missing, invalid, and valid dates', () => {
  assert.equal(formatEventDate(null), 'TBD');
  assert.equal(formatEventDate('not-a-date'), 'Invalid Date');
  const formatted = formatEventDate('2026-12-25T10:30:00.000Z', 'en-US');
  assert.match(formatted, /2026/);
});

test('formatEventTime returns empty string for invalid input and time for valid date', () => {
  assert.equal(formatEventTime(null), '');
  assert.equal(formatEventTime('bad'), '');
  const time = formatEventTime('2026-12-25T10:30:00.000Z', 'en-US');
  assert.ok(time.length > 0);
});

test('isUpcomingEvent compares against referenceDate accurately', () => {
  const ref = new Date('2026-12-01T00:00:00.000Z');
  assert.equal(isUpcomingEvent('2026-12-02T00:00:00.000Z', ref), true);
  assert.equal(isUpcomingEvent('2026-11-30T00:00:00.000Z', ref), false);
  assert.equal(isUpcomingEvent(null, ref), false);
});

test('formatRelativeTime returns human-readable relative strings', () => {
  const ref = new Date('2026-12-10T12:00:00.000Z');
  assert.equal(formatRelativeTime('2026-12-10T11:59:45.000Z', ref), 'just now');
  assert.equal(formatRelativeTime('2026-12-10T11:45:00.000Z', ref), '15m ago');
  assert.equal(formatRelativeTime('2026-12-10T15:00:00.000Z', ref), 'in 3h');
  assert.equal(formatRelativeTime('2026-12-08T12:00:00.000Z', ref), '2d ago');
});

test('formatSeatSummary handles open capacity and bounded capacity', () => {
  assert.equal(formatSeatSummary(12, null), '12 registered');
  assert.equal(formatSeatSummary(18, 25), '18 / 25 seats (7 left)');
  assert.equal(formatSeatSummary(30, 25), '30 / 25 seats (0 left)');
});
