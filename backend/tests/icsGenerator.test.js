import test from 'node:test';
import assert from 'node:assert/strict';
import { generateEventIcs } from '../src/utils/icsGenerator.js';

test('generateEventIcs produces valid RFC 5545 VCALENDAR output', () => {
  const ics = generateEventIcs({
    _id: 'evt-001',
    title: 'HackNova, 2026; Finals',
    shortDescription: 'Campus hackathon finals',
    venue: 'Main Auditorium',
    eventDate: '2027-03-15T10:00:00.000Z',
  });

  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('BEGIN:VEVENT'));
  assert.ok(ics.includes('SUMMARY:HackNova\\, 2026\\; Finals'));
  assert.ok(ics.includes('LOCATION:Main Auditorium'));
  assert.ok(ics.includes('END:VCALENDAR'));
});

