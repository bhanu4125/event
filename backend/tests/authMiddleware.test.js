import test from 'node:test';
import assert from 'node:assert/strict';
import { protect, authorize, validateObjectId } from '../src/middleware/auth.js';
import User from '../src/models/User.js';
import { signAuthToken } from '../src/utils/jwt.js';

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

test('protect rejects missing or invalid Bearer tokens with 401', async () => {
  const res1 = createMockRes();
  let next1 = false;
  await protect({ headers: {} }, res1, () => {
    next1 = true;
  });
  assert.equal(next1, false);
  assert.equal(res1.statusCode, 401);

  const res2 = createMockRes();
  await protect({ headers: { authorization: 'Bearer invalid.token.here' } }, res2, () => {});
  assert.equal(res2.statusCode, 401);
});

test('protect attaches user to req when token is valid', async () => {
  const origFindById = User.findById;
  User.findById = () => ({
    select: async () => ({ _id: 'u1', name: 'Tester', role: 'student' }),
  });

  try {
    const token = signAuthToken('u1', '1h');
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createMockRes();
    let nextCalled = false;

    await protect(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user._id, 'u1');
  } finally {
    User.findById = origFindById;
  }
});

