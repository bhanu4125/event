import test from 'node:test';
import assert from 'node:assert/strict';
import { sendSuccess, sendError } from '../src/utils/response.js';

const createMockRes = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.body = payload;
    return this;
  },
});

test('sendSuccess formats payload and status code', () => {
  const res = createMockRes();
  sendSuccess(res, { id: 1 }, 'Created', 201);
  assert.equal(res.statusCode, 201);
  assert.deepEqual(res.body, { success: true, message: 'Created', data: { id: 1 } });
});

test('sendError formats error payload and status code', () => {
  const res = createMockRes();
  sendError(res, 'Bad Request', 400, { code: 'INVALID_INPUT' });
  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { success: false, message: 'Bad Request', code: 'INVALID_INPUT' });
});

