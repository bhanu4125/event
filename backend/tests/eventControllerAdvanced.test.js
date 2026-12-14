import test from 'node:test';
import assert from 'node:assert/strict';
import Event from '../src/models/Event.js';
import Registration from '../src/models/Registration.js';
import EventAuditLog from '../src/models/EventAuditLog.js';
import User from '../src/models/User.js';
import {
  getRecommendedEvents,
  getEventsCalendar,
  getOrganizerEvents,
  getAdminEvents,
  getEventById,
  getEventAuditLogs,
  getEventRegistrationStatus,
} from '../src/controllers/eventController.js';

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

test('getRecommendedEvents ranks events by user interests and department', async () => {
  const origFind = Event.find;
  Event.find = () => ({
    populate: () => ({
      lean: async () => [
        { _id: 'e1', title: 'AI Workshop', category: 'Technical', tags: ['AI'], eventDate: new Date(Date.now() + 86400000) },
        { _id: 'e2', title: 'Art Fair', category: 'Cultural', tags: ['Art'], eventDate: new Date(Date.now() + 86400000) },
      ],
    }),
  });

  try {
    const req = { user: { role: 'student', interests: ['AI', 'Technical'], department: 'CSE' } };
    const res = createMockRes();
    await getRecommendedEvents(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data[0].title, 'AI Workshop');
  } finally {
    Event.find = origFind;
  }
});

test('getEventsCalendar parses YYYY-MM query and returns sorted events', async () => {
  const origFind = Event.find;
  let capturedQuery = null;

  Event.find = (q) => {
    capturedQuery = q;
    return {
      populate: () => ({
        sort: async () => [{ _id: 'e1', title: 'Winter Hackathon' }],
      }),
    };
  };

  try {
    const req = { query: { month: '2026-12' } };
    const res = createMockRes();
    await getEventsCalendar(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.month, '2026-12');
    assert.equal(res.body.count, 1);
    assert.equal(capturedQuery.status, 'published');
  } finally {
    Event.find = origFind;
  }
});

test('getOrganizerEvents filters by organizer and optional status', async () => {
  const origFind = Event.find;
  const origCount = Event.countDocuments;
  let capturedQuery = null;

  Event.countDocuments = async () => 1;
  Event.find = (q) => {
    capturedQuery = q;
    return {
      sort: async () => [{ _id: 'e1', title: 'Org Event', status: 'draft' }],
    };
  };

  try {
    const req = { user: { _id: 'org-1' }, query: { status: 'draft', search: 'Org' } };
    const res = createMockRes();
    await getOrganizerEvents(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(capturedQuery.organizer, 'org-1');
    assert.equal(capturedQuery.status, 'draft');
    assert.equal(res.body.data.length, 1);
  } finally {
    Event.find = origFind;
    Event.countDocuments = origCount;
  }
});

test('getAdminEvents returns events for admin inspection', async () => {
  const origFind = Event.find;
  const origCount = Event.countDocuments;
  Event.countDocuments = async () => 2;
  Event.find = () => ({
    populate: () => ({
      sort: async () => [{ _id: 'e1', title: 'Pending Review', status: 'pending_approval' }],
    }),
  });

  try {
    const req = { query: { status: 'pending_approval' } };
    const res = createMockRes();
    await getAdminEvents(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data[0].status, 'pending_approval');
  } finally {
    Event.find = origFind;
    Event.countDocuments = origCount;
  }
});

test('getEventById blocks draft event for non-owner student with 403', async () => {
  const origFindById = Event.findById;
  Event.findById = () => ({
    populate: async () => ({
      _id: 'e1',
      status: 'draft',
      organizer: { _id: 'org-1' },
      toObject: () => ({ _id: 'e1', status: 'draft' }),
    }),
  });

  try {
    const req = { params: { id: 'e1' }, user: { _id: 'student-1', role: 'student' }, headers: {} };
    const res = createMockRes();
    await getEventById(req, res);
    assert.equal(res.statusCode, 403);
  } finally {
    Event.findById = origFindById;
  }
});

test('getEventById computes waitlistPosition for waitlisted user', async () => {
  const origEventFind = Event.findById;
  const origRegCount = Registration.countDocuments;
  const origRegFindOne = Registration.findOne;

  Event.findById = () => ({
    populate: async () => ({
      _id: 'e1',
      status: 'published',
      organizer: { _id: 'org-1' },
      toObject: () => ({ _id: 'e1', status: 'published', title: 'Full Event' }),
    }),
  });

  let countCall = 0;
  Registration.countDocuments = async () => {
    countCall += 1;
    return countCall === 1 ? 4 : 2;
  };
  Registration.findOne = async () => ({
    _id: 'reg-1',
    status: 'waitlisted',
    createdAt: new Date('2026-12-03T10:00:00Z'),
  });

  try {
    const req = { params: { id: 'e1' }, user: { _id: 'student-1', role: 'student' }, headers: {} };
    const res = createMockRes();
    await getEventById(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.waitlistCount, 4);
    assert.equal(res.body.data.waitlistPosition, 3);
    assert.equal(res.body.data.userRegistrationStatus, 'waitlisted');
  } finally {
    Event.findById = origEventFind;
    Registration.countDocuments = origRegCount;
    Registration.findOne = origRegFindOne;
  }
});

test('getEventAuditLogs returns timeline logs', async () => {
  const origFind = EventAuditLog.find;
  EventAuditLog.find = () => ({
    populate: () => ({
      sort: async () => [{ _id: 'log-1', action: 'approved' }],
    }),
  });

  try {
    const req = { params: { id: 'e1' } };
    const res = createMockRes();
    await getEventAuditLogs(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.count, 1);
  } finally {
    EventAuditLog.find = origFind;
  }
});

test('getEventRegistrationStatus returns registered false when no active registration exists', async () => {
  const origEventFind = Event.findById;
  const origFindOne = Registration.findOne;
  const origCount = Registration.countDocuments;
  Event.findById = () => ({
    select: async () => ({
      _id: 'e1',
      currentRegistrations: 0,
      confirmedCount: 0,
      maxCapacity: 50,
      waitlistEnabled: true,
      status: 'published',
    }),
  });
  Registration.findOne = async () => null;
  Registration.countDocuments = async () => 2;

  try {
    const req = { params: { id: 'e1' }, user: { _id: 'u1' }, headers: {} };
    const res = createMockRes();
    await getEventRegistrationStatus(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.isRegistered, false);
    assert.equal(res.body.data.waitlistCount, 2);
  } finally {
    Event.findById = origEventFind;
    Registration.findOne = origFindOne;
    Registration.countDocuments = origCount;
  }
});
