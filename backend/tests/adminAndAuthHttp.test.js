import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import Event from '../src/models/Event.js';
import EventAuditLog from '../src/models/EventAuditLog.js';
import Notification from '../src/models/Notification.js';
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

const makeUserLookup = (id, role = 'student') => ({
  select: async () => ({ _id: id, role, name: 'Test User', email: 'test@campus.edu' }),
});

test('HTTP GET /api/events/admin/all enforces admin role and returns queue', async () => {
  const origUserFind = User.findById;
  const origEventFind = Event.find;
  const origEventCount = Event.countDocuments;

  const adminId = '65f1a2b3c4d5e6f7a8b9d001';
  const studentId = '65f1a2b3c4d5e6f7a8b9d002';

  User.findById = (id) => makeUserLookup(id, id === adminId ? 'admin' : 'student');
  Event.countDocuments = async () => 1;
  Event.find = () => ({
    populate: () => ({
      sort: async () => [{ _id: 'e1', title: 'Robotics Expo', status: 'pending_approval' }],
    }),
  });

  try {
    await withServer(async (baseUrl) => {
      const studentRes = await fetch(`${baseUrl}/api/events/admin/all`, {
        headers: { Authorization: `Bearer ${signAuthToken(studentId)}` },
      });
      assert.equal(studentRes.status, 403);

      const adminRes = await fetch(`${baseUrl}/api/events/admin/all?status=pending_approval`, {
        headers: { Authorization: `Bearer ${signAuthToken(adminId)}` },
      });
      const body = await adminRes.json();
      assert.equal(adminRes.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.length, 1);
    });
  } finally {
    User.findById = origUserFind;
    Event.find = origEventFind;
    Event.countDocuments = origEventCount;
  }
});

test('HTTP POST /api/events/:id/approve approves pending event for admin', async () => {
  const origUserFind = User.findById;
  const origEventFind = Event.findById;
  const origAuditCreate = EventAuditLog.create;
  const origNotifCreate = Notification.create;

  const adminId = '65f1a2b3c4d5e6f7a8b9d003';
  const eventId = '65f1a2b3c4d5e6f7a8b9d004';
  const mockEvent = {
    _id: eventId,
    title: 'Cloud Summit',
    status: 'pending_approval',
    organizer: '65f1a2b3c4d5e6f7a8b9d005',
    save: async function save() {
      return this;
    },
  };

  User.findById = () => makeUserLookup(adminId, 'admin');
  Event.findById = async () => mockEvent;
  EventAuditLog.create = async () => ({ _id: 'audit-1' });
  Notification.create = async () => ({ _id: 'notif-1' });

  try {
    await withServer(async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/events/${eventId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${signAuthToken(adminId)}`,
        },
        body: JSON.stringify({ remarks: 'Looks great' }),
      });
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.equal(mockEvent.status, 'approved');
    });
  } finally {
    User.findById = origUserFind;
    Event.findById = origEventFind;
    EventAuditLog.create = origAuditCreate;
    Notification.create = origNotifCreate;
  }
});

test('HTTP POST /api/events/:id/reject requires reason and updates status', async () => {
  const origUserFind = User.findById;
  const origEventFind = Event.findById;
  const origAuditCreate = EventAuditLog.create;
  const origNotifCreate = Notification.create;

  const adminId = '65f1a2b3c4d5e6f7a8b9d006';
  const eventId = '65f1a2b3c4d5e6f7a8b9d007';
  const mockEvent = {
    _id: eventId,
    title: 'Incomplete Event',
    status: 'pending_approval',
    organizer: '65f1a2b3c4d5e6f7a8b9d008',
    save: async function save() {
      return this;
    },
  };

  User.findById = () => makeUserLookup(adminId, 'admin');
  Event.findById = async () => mockEvent;
  EventAuditLog.create = async () => ({ _id: 'audit-2' });
  Notification.create = async () => ({ _id: 'notif-2' });

  try {
    await withServer(async (baseUrl) => {
      const badRes = await fetch(`${baseUrl}/api/events/${eventId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${signAuthToken(adminId)}`,
        },
        body: JSON.stringify({}),
      });
      assert.equal(badRes.status, 400);

      const okRes = await fetch(`${baseUrl}/api/events/${eventId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${signAuthToken(adminId)}`,
        },
        body: JSON.stringify({ reason: 'Missing venue confirmation' }),
      });
      assert.equal(okRes.status, 200);
      assert.equal(mockEvent.status, 'rejected');
    });
  } finally {
    User.findById = origUserFind;
    Event.findById = origEventFind;
    EventAuditLog.create = origAuditCreate;
    Notification.create = origNotifCreate;
  }
});

test('HTTP POST /api/auth/login validates required credentials and rejects unknown user', async () => {
  const origFindOne = User.findOne;
  User.findOne = () => ({
    select: async () => null,
  });

  try {
    await withServer(async (baseUrl) => {
      const missingRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: '' }),
      });
      assert.equal(missingRes.status, 400);

      const invalidRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'nobody@campus.edu', password: 'Password123!' }),
      });
      assert.equal(invalidRes.status, 401);
    });
  } finally {
    User.findOne = origFindOne;
  }
});
