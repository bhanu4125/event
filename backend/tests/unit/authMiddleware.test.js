import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { authorize, validateObjectId } from '../../src/middleware/auth.js';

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

describe('authorize middleware', () => {
  it('calls next() when user role is permitted', () => {
    const middleware = authorize('organizer', 'admin');
    const req = { user: { role: 'organizer' } };
    const res = createMockRes();
    let nextCalled = false;

    middleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
  });

  it('returns 403 when user role is not permitted', () => {
    const middleware = authorize('admin');
    const req = { user: { role: 'student' } };
    const res = createMockRes();
    let nextCalled = false;

    middleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.success, false);
  });
});

describe('validateObjectId middleware', () => {
  it('calls next() for a valid Mongo ObjectId', () => {
    const middleware = validateObjectId('id');
    const req = { params: { id: new mongoose.Types.ObjectId().toString() } };
    const res = createMockRes();
    let nextCalled = false;

    middleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
  });

  it('returns 400 for an invalid ObjectId', () => {
    const middleware = validateObjectId('id');
    const req = { params: { id: 'not-a-valid-id' } };
    const res = createMockRes();
    let nextCalled = false;

    middleware(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
  });
});
