import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeCsvCell,
  buildAttendeesCsv,
  buildEventsSummaryCsv,
} from '../src/utils/csvExport.js';

test('escapeCsvCell neutralizes CSV formula injection prefixes and quotes inner quotes', () => {
  assert.equal(escapeCsvCell('=CMD()'), `"'=CMD()"`);
  assert.equal(escapeCsvCell('+1234'), `"'+1234"`);
  assert.equal(escapeCsvCell('He said "Hi"'), `"He said ""Hi"""`);
});

test('buildAttendeesCsv formats individual and team rows', () => {
  const csv = buildAttendeesCsv([
    {
      registrationType: 'individual',
      participant: { name: 'Alice', email: 'a@e.edu', department: 'CS' },
      registeredAt: '2027-01-01T10:00:00.000Z',
    },
    {
      registrationType: 'team',
      team: { name: 'Alpha' },
      leader: { name: 'Bob', email: 'b@e.edu', department: 'IT' },
      registeredAt: '2027-01-02T10:00:00.000Z',
      promotedAt: '2027-01-03T10:00:00.000Z',
    },
  ]);

  const lines = csv.split('\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[1].includes('"Alice"'));
  assert.ok(lines[2].includes('"Alpha (Bob)"'));
});

test('buildEventsSummaryCsv formats event summary rows', () => {
  const csv = buildEventsSummaryCsv([
    { title: 'Hackathon', category: 'Hackathon', status: 'published', confirmedCount: 10, maxCapacity: 50, waitlistEnabled: true },
  ]);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.ok(lines[1].includes('"Hackathon"'));
  assert.ok(lines[1].includes('"Yes"'));
});
