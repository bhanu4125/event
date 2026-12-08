import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateEventPayload } from '../../src/utils/eventValidation.js';

describe('validateEventPayload', () => {
  it('returns no errors for a valid individual event payload', () => {
    const errors = validateEventPayload({
      eventDate: '2026-12-20',
      registrationStartDate: '2026-12-01',
      registrationDeadline: '2026-12-18',
      maxCapacity: 150,
      waitlistCapacity: 30,
      eventType: 'Individual',
      isPaid: true,
      registrationFee: 250,
      contactInfo: { email: 'organizer@eventra.edu' },
    });
    assert.deepEqual(errors, []);
  });

  it('rejects registration deadline after event date', () => {
    const errors = validateEventPayload({
      eventDate: '2026-12-10',
      registrationDeadline: '2026-12-15',
    });
    assert.ok(errors.some((e) => e.includes('Registration deadline cannot be after')));
  });

  it('rejects registration start date after registration deadline', () => {
    const errors = validateEventPayload({
      eventDate: '2026-12-20',
      registrationStartDate: '2026-12-15',
      registrationDeadline: '2026-12-10',
    });
    assert.ok(errors.some((e) => e.includes('Registration start date cannot be after')));
  });

  it('rejects invalid capacity and waitlist capacity values', () => {
    const errors = validateEventPayload({
      maxCapacity: 0,
      waitlistCapacity: -5,
    });
    assert.equal(errors.length, 2);
  });

  it('rejects team events where maxTeamSize < minTeamSize', () => {
    const errors = validateEventPayload({
      eventType: 'Team',
      minTeamSize: 4,
      maxTeamSize: 2,
    });
    assert.ok(errors.some((e) => e.includes('Maximum team size')));
  });

  it('rejects invalid contact email format', () => {
    const errors = validateEventPayload({
      contactInfo: { email: 'not-an-email' },
    });
    assert.ok(errors.some((e) => e.includes('valid email')));
  });
});
