import test from 'node:test';
import assert from 'node:assert/strict';
import User from '../src/models/User.js';
import {
  register,
  login,
  demoLogin,
  changePassword,
  updateMyInterests,
} from '../src/controllers/authController.js';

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

test('register rejects missing fields or short password', async () => {
  const res1 = createMockRes();
  await register({ body: { email: 'a@b.com' } }, res1);
  assert.equal(res1.statusCode, 400);

  const res2 = createMockRes();
  await register({ body: { name: 'Alex', email: 'a@b.com', password: '123' } }, res2);
  assert.equal(res2.statusCode, 400);
});

test('register prevents admin self-registration and normalizes email', async () => {
  const origFindOne = User.findOne;
  const origCreate = User.create;
  let createdDoc = null;

  User.findOne = async () => null;
  User.create = async (doc) => {
    createdDoc = doc;
    return { _id: 'u1', ...doc };
  };

  try {
    const res = createMockRes();
    await register(
      {
        body: {
          name: '  Alice  ',
          email: '  Alice@Eventra.EDU ',
          password: 'password123',
          role: 'admin',
        },
      },
      res
    );

    assert.equal(res.statusCode, 201);
    assert.equal(createdDoc.role, 'student');
    assert.equal(createdDoc.email, 'alice@eventra.edu');
    assert.equal(createdDoc.name, 'Alice');
    assert.ok(res.body.data.token);
  } finally {
    User.findOne = origFindOne;
    User.create = origCreate;
  }
});

test('login blocks mismatched portalRole with 403', async () => {
  const origFindOne = User.findOne;
  User.findOne = () => ({
    select: async () => ({
      _id: 'u2',
      name: 'Sam',
      email: 'sam@eventra.edu',
      role: 'student',
      matchPassword: async () => true,
    }),
  });

  try {
    const res = createMockRes();
    await login(
      { body: { email: 'sam@eventra.edu', password: 'password123', portalRole: 'admin' } },
      res
    );
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.code, 'UNAUTHORIZED_ACCESS');
  } finally {
    User.findOne = origFindOne;
  }
});

test('demoLogin is disabled in production', async () => {
  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const res = createMockRes();
    await demoLogin({ body: { role: 'admin' } }, res);
    assert.equal(res.statusCode, 403);
  } finally {
    process.env.NODE_ENV = prevEnv;
  }
});

test('changePassword validates current password and updates hash', async () => {
  const origFindById = User.findById;
  let saved = false;
  User.findById = () => ({
    select: async () => ({
      _id: 'u3',
      password: 'old',
      matchPassword: async (pwd) => pwd === 'correct-old',
      save: async () => {
        saved = true;
      },
    }),
  });

  try {
    const badRes = createMockRes();
    await changePassword(
      { user: { _id: 'u3' }, body: { currentPassword: 'wrong', newPassword: 'newpassword' } },
      badRes
    );
    assert.equal(badRes.statusCode, 401);

    const okRes = createMockRes();
    await changePassword(
      { user: { _id: 'u3' }, body: { currentPassword: 'correct-old', newPassword: 'newpassword' } },
      okRes
    );
    assert.equal(okRes.statusCode, 200);
    assert.equal(saved, true);
  } finally {
    User.findById = origFindById;
  }
});

test('updateMyInterests trims, deduplicates, and persists interests', async () => {
  const origUpdate = User.findByIdAndUpdate;
  let updatedInterests = null;
  User.findByIdAndUpdate = (_id, update) => {
    updatedInterests = update.interests;
    return { select: async () => ({ interests: updatedInterests }) };
  };

  try {
    const res = createMockRes();
    await updateMyInterests(
      { user: { _id: 'u4' }, body: { interests: [' AI ', 'AI', '', 'Robotics'] } },
      res
    );
    assert.equal(res.statusCode, 200);
    assert.deepEqual(updatedInterests, ['AI', 'Robotics']);
  } finally {
    User.findByIdAndUpdate = origUpdate;
  }
});

