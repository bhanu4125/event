import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeRegex } from '../src/utils/regex.js';

test('escapeRegex escapes special regex characters safely', () => {
  const raw = 'C++ (2026) [AI/ML]?*';
  const escaped = escapeRegex(raw);
  const regex = new RegExp(escaped, 'i');
  assert.ok(regex.test(raw));
  assert.equal(regex.test('C   2026'), false);
});

test('escapeRegex handles empty input', () => {
  assert.equal(escapeRegex(''), '');
});

