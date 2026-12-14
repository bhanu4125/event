import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGoogleCalendarUrl } from '../src/utils/calendarExport.js';

test('buildGoogleCalendarUrl builds valid Google Calendar template URL', () => {
  const url = buildGoogleCalendarUrl({
    title: 'AI Workshop',
    shortDescription: 'Hands-on session',
    venue: 'Lab 302',
    eventDate: '2027-06-01T14:00:00.000Z',
  });

  assert.ok(url.startsWith('https://calendar.google.com/calendar/render?'));
  assert.ok(url.includes('action=TEMPLATE'));
  assert.ok(url.includes('text=AI+Workshop'));
  assert.ok(url.includes('location=Lab+302'));
});

test('buildGoogleCalendarUrl returns # for missing event', () => {
  assert.equal(buildGoogleCalendarUrl(null), '#');
});

