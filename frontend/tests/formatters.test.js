import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatFee,
  calculateFillPercentage,
  formatCapacityLabel,
} from '../src/utils/formatters.js';

test('formatFee returns Free for unpaid or zero fee events', () => {
  assert.equal(formatFee(false, 25), 'Free');
  assert.equal(formatFee(true, 0), 'Free');
  assert.equal(formatFee(true, 15), '$15');
});

test('calculateFillPercentage clamps between 0 and 100', () => {
  assert.equal(calculateFillPercentage(0, 0), 0);
  assert.equal(calculateFillPercentage(5, 10), 50);
  assert.equal(calculateFillPercentage(15, 10), 100);
});

test('formatCapacityLabel formats seats and remaining count', () => {
  assert.equal(formatCapacityLabel(3, 10), '3 / 10 seats (7 left)');
  assert.equal(formatCapacityLabel(12, 10), '12 / 10 seats (0 left)');
});

