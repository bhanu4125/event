import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import Event from '../src/models/Event.js';
import Registration from '../src/models/Registration.js';
import User from '../src/models/User.js';
import { signAuthToken } from '../src/utils/jwt.js';

const withServer = async (fn) => {
  process.env.NODE_ENV = 'test';
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
};

test('HTTP GET /api/events/categories returns category counts', async () => {
  const origAgg = Event.aggregate;
  Event.aggregate = async () => [
    { _id: 'Technical', count: 3 },
    { _id: 'Workshop', count: 2 },
  ];

  try {
    await withServer(async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/events/categories`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      const tech = body.data.find((c) => c.name === 'Technical');
      assert.equal(tech.count, 3);
    });
  } finally {
    Event.aggregate = origAgg;
  }
});

test('HTTP GET /api/events/public returns paginated published events', async () => {
  const origCount = Event.countDocuments;
  const origFind = Event.find;

  Event.countDocuments = async () => 1;
  Event.find = () => ({
    populate: () => ({
      sort: () => ({
        skip: () => ({
          limit: async () => [{ _id: 'e1', title: 'Campus Expo', status: 'published' }],
        }),
      }),
    }),
  });

  try {
    await withServer(async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/events/public?category=Technical&page=1&limit=9`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.total, 1);
      assert.equal(body.data[0].title, 'Campus Expo');
    });
  } finally {
    Event.countDocuments = origCount;
    Event.find = origFind;
  }
});

test('HTTP GET /api/events/admin/analytics enforces admin role', async () => {
  const origFindById = User.findById;
  const origEventFind = Event.find;
  const origRegAgg = Registration.aggregate;

  User.findById = (id) => ({
    select: async () =>
      id === 'admin-1'
        ? { _id: 'admin-1', role: 'admin', name: 'Dean' }
        : { _id: 'student-1', role: 'student', name: 'Student' },
  });
  Event.find = () => ({
    select: () => ({
      lean: async () => [{ category: 'Workshop', status: 'published', maxCapacity: 20, confirmedCount: 10 }],
    }),
  });
  Registration.aggregate = async () => [{ _id: 'confirmed', count: 10 }];

  try {
    await withServer(async (baseUrl) => {
      const studentToken = signAuthToken('student-1', '1h');
      const res403 = await fetch(`${baseUrl}/api/events/admin/analytics`, {
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      assert.equal(res403.status, 403);

      const adminToken = signAuthToken('admin-1', '1h');
      const res200 = await fetch(`${baseUrl}/api/events/admin/analytics`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const body = await res200.json();
      assert.equal(res200.status, 200);
      assert.equal(body.data.utilizationRate, 50);
    });
  } finally {
    User.findById = origFindById;
    Event.find = origEventFind;
    Registration.aggregate = origRegAgg;
  }
});

test('HTTP POST /api/auth/register rejects invalid payload over HTTP', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test', email: 'test@e.edu', password: '12' }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });
});

test('HTTP GET /api/auth/me returns authenticated user profile', async () => {
  const origFindById = User.findById;
  User.findById = (id) => ({
    select: async () => ({ _id: id, name: 'Elena', email: 'elena@eventra.edu', role: 'student' }),
    then: (resolve) => resolve({ _id: id, name: 'Elena', email: 'elena@eventra.edu', role: 'student' }),
  });

  try {
    await withServer(async (baseUrl) => {
      const token = signAuthToken('stu-1', '1h');
      const res = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.email, 'elena@eventra.edu');
    });
  } finally {
    User.findById = origFindById;
  }
});
