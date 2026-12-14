import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import Team from '../src/models/Team.js';
import Notification from '../src/models/Notification.js';
import Bookmark from '../src/models/Bookmark.js';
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

const makeUserLookup = (id, role = 'student') => ({
  select: async () => ({ _id: id, role, name: 'Test User', email: 'test@campus.edu' }),
});

test('HTTP GET /api/teams returns recruiting teams list', async () => {
  const origFind = Team.find;
  let capturedQuery = null;

  Team.find = (q) => {
    capturedQuery = q;
    return {
      populate: () => ({
        populate: () => ({
          populate: () => ({
            sort: async () => [
              {
                _id: '65f1a2b3c4d5e6f7a8b9c0d1',
                name: 'Alpha Builders',
                status: 'forming',
                members: [{ user: 'u1' }],
                event: { maxTeamSize: 4 },
                toObject: () => ({ _id: '65f1a2b3c4d5e6f7a8b9c0d1', name: 'Alpha Builders', status: 'forming' }),
              },
            ],
          }),
        }),
      }),
    };
  };

  try {
    await withServer(async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/teams?search=Alpha`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.length, 1);
      assert.equal(capturedQuery.isPublicRecruiting, true);
    });
  } finally {
    Team.find = origFind;
  }
});

test('HTTP GET /api/teams/:id validates ObjectId and handles 404', async () => {
  const origUserFind = User.findById;
  const origTeamFind = Team.findById;

  const userId = '65f1a2b3c4d5e6f7a8b9c010';
  const token = signAuthToken(userId);
  User.findById = () => makeUserLookup(userId, 'student');
  Team.findById = () => ({
    populate: () => ({
      populate: () => ({
        populate: () => ({
          populate: async () => null,
        }),
      }),
    }),
  });

  try {
    await withServer(async (baseUrl) => {
      const badRes = await fetch(`${baseUrl}/api/teams/not-valid-id`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(badRes.status, 400);

      const missingRes = await fetch(`${baseUrl}/api/teams/65f1a2b3c4d5e6f7a8b9c099`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(missingRes.status, 404);
    });
  } finally {
    User.findById = origUserFind;
    Team.findById = origTeamFind;
  }
});

test('HTTP /api/notifications returns unreadCount and marks all read', async () => {
  const origUserFind = User.findById;
  const origNotifFind = Notification.find;
  const origNotifCount = Notification.countDocuments;
  const origUpdateMany = Notification.updateMany;
  const origDelete = Notification.findOneAndDelete;

  const userId = '65f1a2b3c4d5e6f7a8b9c011';
  const token = signAuthToken(userId);
  User.findById = () => makeUserLookup(userId, 'student');
  Notification.find = () => ({
    populate: () => ({
      populate: () => ({
        sort: () => ({
          limit: async () => [{ _id: 'n1', title: 'Promoted', isRead: false }],
        }),
      }),
    }),
  });
  Notification.countDocuments = async () => 1;
  Notification.updateMany = async () => ({ modifiedCount: 1 });
  Notification.findOneAndDelete = async () => null;

  try {
    await withServer(async (baseUrl) => {
      const listRes = await fetch(`${baseUrl}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const listBody = await listRes.json();
      assert.equal(listRes.status, 200);
      assert.equal(listBody.unreadCount, 1);
      assert.equal(listBody.data.length, 1);

      const markRes = await fetch(`${baseUrl}/api/notifications/mark-all-read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(markRes.status, 200);

      const delRes = await fetch(`${baseUrl}/api/notifications/65f1a2b3c4d5e6f7a8b9c088`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(delRes.status, 404);
    });
  } finally {
    User.findById = origUserFind;
    Notification.find = origNotifFind;
    Notification.countDocuments = origNotifCount;
    Notification.updateMany = origUpdateMany;
    Notification.findOneAndDelete = origDelete;
  }
});

test('HTTP /api/bookmarks/check/:eventId and POST /api/bookmarks/:eventId work with auth', async () => {
  const origUserFind = User.findById;
  const origExists = Bookmark.exists;
  const origEventFind = Event.findById;

  const userId = '65f1a2b3c4d5e6f7a8b9c012';
  const eventId = '65f1a2b3c4d5e6f7a8b9c022';
  const token = signAuthToken(userId);
  User.findById = () => makeUserLookup(userId, 'student');
  Bookmark.exists = async () => ({ _id: 'bm-1' });
  Event.findById = async () => null;

  try {
    await withServer(async (baseUrl) => {
      const checkRes = await fetch(`${baseUrl}/api/bookmarks/check/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const checkBody = await checkRes.json();
      assert.equal(checkRes.status, 200);
      assert.equal(checkBody.isBookmarked, true);

      const postRes = await fetch(`${baseUrl}/api/bookmarks/${eventId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(postRes.status, 404);
    });
  } finally {
    User.findById = origUserFind;
    Bookmark.exists = origExists;
    Event.findById = origEventFind;
  }
});

test('HTTP GET /api/events/:id/ics returns text/calendar attachment', async () => {
  const origFindById = Event.findById;
  const eventId = '65f1a2b3c4d5e6f7a8b9c033';

  Event.findById = async () => ({
    _id: eventId,
    title: 'HackNight 2026',
    status: 'published',
    description: 'Overnight build sprint',
    venue: 'Auditorium',
    eventDate: '2026-12-20T18:00:00.000Z',
  });

  try {
    await withServer(async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/events/${eventId}/ics`);
      const text = await res.text();
      assert.equal(res.status, 200);
      assert.match(res.headers.get('content-type') || '', /text\/calendar/);
      assert.match(text, /BEGIN:VCALENDAR/);
      assert.match(text, /SUMMARY:HackNight 2026/);
    });
  } finally {
    Event.findById = origFindById;
  }
});

test('HTTP GET /api/events/:id/attendees/export enforces organizer role and returns CSV', async () => {
  const origUserFind = User.findById;
  const origEventFind = Event.findById;
  const origRegFind = Registration.find;

  const orgId = '65f1a2b3c4d5e6f7a8b9c044';
  const studentId = '65f1a2b3c4d5e6f7a8b9c045';
  const eventId = '65f1a2b3c4d5e6f7a8b9c046';

  User.findById = (id) => makeUserLookup(id, id === orgId ? 'organizer' : 'student');
  Event.findById = async () => ({ _id: eventId, title: 'Tech Summit', organizer: orgId });
  Registration.find = () => ({
    populate: () => ({
      populate: () => ({
        populate: () => ({
          sort: async () => [
            {
              participant: { name: 'Riya', email: 'riya@campus.edu', department: 'CSE', year: 3 },
              registrationType: 'individual',
              status: 'confirmed',
              registeredAt: new Date('2026-12-01T10:00:00Z'),
            },
          ],
        }),
      }),
    }),
  });

  try {
    await withServer(async (baseUrl) => {
      const studentRes = await fetch(`${baseUrl}/api/events/${eventId}/attendees/export`, {
        headers: { Authorization: `Bearer ${signAuthToken(studentId)}` },
      });
      assert.equal(studentRes.status, 403);

      const orgRes = await fetch(`${baseUrl}/api/events/${eventId}/attendees/export`, {
        headers: { Authorization: `Bearer ${signAuthToken(orgId)}` },
      });
      const csv = await orgRes.text();
      assert.equal(orgRes.status, 200);
      assert.match(orgRes.headers.get('content-type') || '', /text\/csv/);
      assert.match(csv, /Riya/);
    });
  } finally {
    User.findById = origUserFind;
    Event.findById = origEventFind;
    Registration.find = origRegFind;
  }
});
