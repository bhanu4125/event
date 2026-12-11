import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEventPayload } from '../src/utils/eventValidation.js';

test('validateEventPayload accepts valid event payload', () => {
  const errors = validateEventPayload({
    eventDate: '2027-05-20',
    registrationStartDate: '2027-05-01',
    registrationDeadline: '2027-05-18',
    maxCapacity: 50,
    waitlistCapacity: 10,
    posterUrl: 'https://example.com/poster.png',
    contactInfo: { email: 'organizer@eventra.edu' },
  });
  assert.deepEqual(errors, []);
});

test('validateEventPayload rejects deadline after event date', () => {
  const errors = validateEventPayload({
    eventDate: '2027-05-10',
    registrationDeadline: '2027-05-15',
  });
  assert.ok(errors.some((e) => e.includes('after the event date')));
});

test('validateEventPayload rejects invalid posterUrl protocol', () => {
  const errors = validateEventPayload({
    posterUrl: 'javascript:alert(1)',
  });
  assert.ok(errors.some((e) => e.includes('http or https')));
});

test('validateEventPayload rejects maxTeamSize smaller than minTeamSize', () => {
  const errors = validateEventPayload({
    eventType: 'Team',
    minTeamSize: 4,
    maxTeamSize: 2,
  });
  assert.ok(errors.some((e) => e.includes('Maximum team size')));
});
