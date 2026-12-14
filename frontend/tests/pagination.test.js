import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPageNumbers, getPageRange } from '../src/utils/pagination.js';

test('buildPageNumbers returns all pages when totalPages <= 5', () => {
  assert.deepEqual(buildPageNumbers(2, 4), [1, 2, 3, 4]);
  assert.deepEqual(buildPageNumbers(1, 0), []);
});

test('buildPageNumbers includes boundaries and neighbors for large page counts', () => {
  assert.deepEqual(buildPageNumbers(5, 10), [1, 4, 5, 6, 10]);
  assert.deepEqual(buildPageNumbers(1, 10), [1, 2, 10]);
  assert.deepEqual(buildPageNumbers(10, 10), [1, 9, 10]);
});

test('getPageRange computes display indices accurately', () => {
  assert.deepEqual(getPageRange(1, 9, 0), { start: 0, end: 0, total: 0 });
  assert.deepEqual(getPageRange(2, 9, 25), { start: 10, end: 18, total: 25 });
  assert.deepEqual(getPageRange(3, 9, 25), { start: 19, end: 25, total: 25 });
});
