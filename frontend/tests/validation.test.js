import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmail,
  isValidHttpUrl,
  validatePasswordStrength,
  validateDateOrder,
} from '../src/utils/validation.js';

test('isValidEmail validates standard email addresses', () => {
  assert.equal(isValidEmail('student@eventra.edu'), true);
  assert.equal(isValidEmail('  invalid-email  '), false);
  assert.equal(isValidEmail(''), false);
});

test('isValidHttpUrl allows empty or http/https URLs and rejects others', () => {
  assert.equal(isValidHttpUrl(''), true);
  assert.equal(isValidHttpUrl('https://images.unsplash.com/photo.jpg'), true);
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpUrl('not a url'), false);
});

test('validatePasswordStrength enforces 6+ characters', () => {
  assert.equal(validatePasswordStrength('12345'), 'Password must be at least 6 characters');
  assert.equal(validatePasswordStrength('secret123'), '');
});

test('validateDateOrder rejects end date before start date', () => {
  assert.ok(validateDateOrder('2027-05-10', '2027-05-05', 'Deadline').includes('Deadline'));
  assert.equal(validateDateOrder('2027-05-05', '2027-05-10', 'Deadline'), '');
});

