import test from 'node:test';
import assert from 'node:assert/strict';
import { authorize, validateObjectId } from '../src/middleware/auth.js';

const createMockRes = () => {
  const res = {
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
  };
  return res;
};

test('authorize allows permitted role', () => {
  const req = { user: { role: 'organizer' } };
  const res = createMockRes();
  let nextCalled = false;

  authorize('organizer', 'admin')(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
});

test('authorize rejects unauthorized role with 403', () => {
  const req = { user: { role: 'student' } };
  const res = createMockRes();
  let nextCalled = false;

  authorize('admin')(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
  assert.equal(res.body.success, false);
});

test('validateObjectId rejects invalid ObjectId with 400', () => {
  const req = { params: { id: 'not-a-valid-id' } };
  const res = createMockRes();
  let nextCalled = false;

  validateObjectId('id')(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 400);
});

test('validateObjectId accepts valid 24-hex ObjectId', () => {
  const req = { params: { id: '507f1f77bcf86cd799439011' } };
  const res = createMockRes();
  let nextCalled = false;

  validateObjectId('id')(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
});

