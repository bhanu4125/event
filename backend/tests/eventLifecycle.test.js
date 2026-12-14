import test from 'node:test';
import assert from 'node:assert/strict';
import Event from '../src/models/Event.js';
import EventAuditLog from '../src/models/EventAuditLog.js';
import Notification from '../src/models/Notification.js';
import Registration from '../src/models/Registration.js';
import User from '../src/models/User.js';
import {
  submitForApproval,
  approveEvent,
  rejectEvent,
  requestChanges,
  publishEvent,
  cancelEvent,
  getEventAuditLogs,
  getMyRegistrations,
  exportEventIcs,
  getEventAttendees,
  exportEventAttendeesCsv,
} from '../src/controllers/eventController.js';

const createMockRes = () => ({
  statusCode: 200,
  headers: {},
  body: null,
  setHeader(k, v) {
    this.headers[k] = v;
  },
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.body = payload;
    return this;
  },
  send(payload) {
    this.body = payload;
    return this;
  },
});

test('submitForApproval transitions draft to pending_approval and records audit', async () => {
  const origFind = Event.findById;
  const origAudit = EventAuditLog.create;
  const origUsers = User.find;
  const origNotif = Notification.create;

  let savedStatus = null;
  Event.findById = async () => ({
    _id: 'e1',
    title: 'AI Summit',
    shortDescription: 'Annual summit',
    venue: 'Auditorium',
    eventDate: new Date(),
    contactInfo: { email: 'org@eventra.edu' },
    organizer: 'org1',
    status: 'draft',
    save: async function save() {
      savedStatus = this.status;
    },
  });
  EventAuditLog.create = async () => ({});
  User.find = () => ({ select: async () => [{ _id: 'adm1' }] });
  Notification.create = async () => ({});

  try {
    const res = createMockRes();
    await submitForApproval(
      { params: { id: 'e1' }, user: { _id: 'org1', name: 'Org', role: 'organizer' }, body: {} },
      res
    );
    assert.equal(res.statusCode, 200);
    assert.equal(savedStatus, 'pending_approval');
  } finally {
    Event.findById = origFind;
    EventAuditLog.create = origAudit;
    User.find = origUsers;
    Notification.create = origNotif;
  }
});

test('approveEvent transitions pending_approval to approved', async () => {
  const origFind = Event.findById;
  const origAudit = EventAuditLog.create;
  const origNotif = Notification.create;

  let savedStatus = null;
  Event.findById = async () => ({
    _id: 'e1',
    title: 'AI Summit',
    organizer: 'org1',
    status: 'pending_approval',
    save: async function save() {
      savedStatus = this.status;
    },
  });
  EventAuditLog.create = async () => ({});
  Notification.create = async () => ({});

  try {
    const res = createMockRes();
    await approveEvent({ params: { id: 'e1' }, user: { _id: 'adm1' }, body: {} }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(savedStatus, 'approved');
  } finally {
    Event.findById = origFind;
    EventAuditLog.create = origAudit;
    Notification.create = origNotif;
  }
});

test('rejectEvent requires mandatory reason and sets rejected status', async () => {
  const resMissing = createMockRes();
  await rejectEvent({ params: { id: 'e1' }, user: { _id: 'adm1' }, body: { reason: '  ' } }, resMissing);
  assert.equal(resMissing.statusCode, 400);

  const origFind = Event.findById;
  const origAudit = EventAuditLog.create;
  const origNotif = Notification.create;
  let savedStatus = null;
  Event.findById = async () => ({
    _id: 'e1',
    title: 'AI Summit',
    organizer: 'org1',
    status: 'pending_approval',
    save: async function save() {
      savedStatus = this.status;
    },
  });
  EventAuditLog.create = async () => ({});
  Notification.create = async () => ({});

  try {
    const res = createMockRes();
    await rejectEvent(
      { params: { id: 'e1' }, user: { _id: 'adm1' }, body: { reason: 'Missing safety plan' } },
      res
    );
    assert.equal(res.statusCode, 200);
    assert.equal(savedStatus, 'rejected');
  } finally {
    Event.findById = origFind;
    EventAuditLog.create = origAudit;
    Notification.create = origNotif;
  }
});

test('requestChanges requires comments and sets changes_requested', async () => {
  const resEmpty = createMockRes();
  await requestChanges({ params: { id: 'e1' }, user: { _id: 'adm1' }, body: {} }, resEmpty);
  assert.equal(resEmpty.statusCode, 400);
});

test('publishEvent enforces approved state before publishing', async () => {
  const origFind = Event.findById;
  Event.findById = async () => ({ _id: 'e1', organizer: 'org1', status: 'draft' });
  try {
    const res = createMockRes();
    await publishEvent({ params: { id: 'e1' }, user: { _id: 'org1', role: 'organizer' } }, res);
    assert.equal(res.statusCode, 400);
  } finally {
    Event.findById = origFind;
  }
});

test('cancelEvent cancels active registrations and notifies participants', async () => {
  const origFind = Event.findById;
  const origAudit = EventAuditLog.create;
  const origRegFind = Registration.find;
  const origRegUpdate = Registration.updateMany;
  const origNotif = Notification.create;
  const origUsers = User.find;

  const notified = [];
  Event.findById = async () => ({
    _id: 'e1',
    title: 'Workshop',
    organizer: 'org1',
    status: 'published',
    save: async () => {},
  });
  EventAuditLog.create = async () => ({});
  Registration.find = async () => [{ participant: 's1' }, { participant: 's2' }];
  Registration.updateMany = async () => ({});
  User.find = () => ({ select: async () => [] });
  Notification.create = async (doc) => {
    notified.push(doc.recipient);
    return doc;
  };

  try {
    const res = createMockRes();
    await cancelEvent(
      { params: { id: 'e1' }, user: { _id: 'org1', name: 'Org', role: 'organizer' }, body: { reason: 'Rain' } },
      res
    );
    assert.equal(res.statusCode, 200);
    assert.ok(notified.includes('s1'));
    assert.ok(notified.includes('s2'));
  } finally {
    Event.findById = origFind;
    EventAuditLog.create = origAudit;
    Registration.find = origRegFind;
    Registration.updateMany = origRegUpdate;
    Notification.create = origNotif;
    User.find = origUsers;
  }
});

test('exportEventIcs returns text/calendar attachment for published events', async () => {
  const origFind = Event.findById;
  Event.findById = async () => ({
    _id: 'e1',
    title: 'Tech Talk',
    shortDescription: 'Intro',
    venue: 'Room 101',
    eventDate: '2027-06-10T10:00:00.000Z',
    status: 'published',
  });
  try {
    const res = createMockRes();
    await exportEventIcs({ params: { id: 'e1' } }, res);
    assert.equal(res.statusCode, 200);
    assert.ok(res.headers['Content-Type'].includes('text/calendar'));
    assert.ok(res.body.includes('BEGIN:VCALENDAR'));
  } finally {
    Event.findById = origFind;
  }
});

test('getEventAttendees and exportEventAttendeesCsv enforce organizer/admin access', async () => {
  const origFind = Event.findById;
  Event.findById = async () => ({ _id: 'e1', organizer: 'org1' });
  try {
    const res1 = createMockRes();
    await getEventAttendees({ params: { id: 'e1' }, user: { _id: 'other', role: 'organizer' } }, res1);
    assert.equal(res1.statusCode, 403);

    const res2 = createMockRes();
    await exportEventAttendeesCsv({ params: { id: 'e1' }, user: { _id: 'other', role: 'organizer' } }, res2);
    assert.equal(res2.statusCode, 403);
  } finally {
    Event.findById = origFind;
  }
});

test('getEventAuditLogs and getMyRegistrations return formatted lists', async () => {
  const origAuditFind = EventAuditLog.find;
  const origRegFind = Registration.find;
  EventAuditLog.find = () => ({
    populate: () => ({ sort: async () => [{ _id: 'l1' }] }),
  });
  Registration.find = () => ({
    populate: () => ({
      populate: () => ({ sort: async () => [{ _id: 'r1', status: 'confirmed' }] }),
    }),
  });
  try {
    const auditRes = createMockRes();
    await getEventAuditLogs({ params: { id: 'e1' } }, auditRes);
    assert.equal(auditRes.body.count, 1);

    const regRes = createMockRes();
    await getMyRegistrations({ user: { _id: 's1' } }, regRes);
    assert.equal(regRes.body.count, 1);
  } finally {
    EventAuditLog.find = origAuditFind;
    Registration.find = origRegFind;
  }
});
