import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateEmailFormat,
  validatePasswordStrength,
  validateEventCapacityInputs,
  validateTeamSizeRange,
} from '../src/utils/validators.js';

test('validateEmailFormat checks valid and invalid email addresses', () => {
  assert.equal(validateEmailFormat('student@campus.edu'), true);
  assert.equal(validateEmailFormat('  alice@uni.ac.in  '), true);
  assert.equal(validateEmailFormat('invalid-email'), false);
  assert.equal(validateEmailFormat(''), false);
});

test('validatePasswordStrength enforces minimum length', () => {
  assert.equal(validatePasswordStrength('').valid, false);
  assert.equal(validatePasswordStrength('12345').valid, false);
  assert.equal(validatePasswordStrength('secret1').valid, true);
});

test('validateEventCapacityInputs validates maxCapacity and waitlistCapacity', () => {
  assert.equal(validateEventCapacityInputs({ maxCapacity: 50, waitlistEnabled: true, waitlistCapacity: 10 }), null);
  assert.equal(validateEventCapacityInputs({ maxCapacity: 0, waitlistEnabled: false }), 'Max capacity must be a positive whole number');
  assert.equal(
    validateEventCapacityInputs({ maxCapacity: 20, waitlistEnabled: true, waitlistCapacity: -2 }),
    'Waitlist capacity must be a positive whole number'
  );
});

test('validateTeamSizeRange validates min and max team bounds', () => {
  assert.equal(validateTeamSizeRange(2, 4), null);
  assert.equal(validateTeamSizeRange(0, 4), 'Minimum team size must be at least 1');
  assert.equal(validateTeamSizeRange(4, 2), 'Maximum team size must be greater than or equal to minimum team size');
});
