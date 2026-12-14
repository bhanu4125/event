import test from 'node:test';
import assert from 'node:assert/strict';
import Event from '../src/models/Event.js';
import Registration from '../src/models/Registration.js';
import Notification from '../src/models/Notification.js';
import {
  createEvent,
  updateEvent,
  registerForEvent,
  unregisterFromEvent,
  getEventWaitlist,
  promoteWaitlistRegistration,
  getEventCategories,
} from '../src/controllers/eventController.js';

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

test('createEvent validates required fields and returns 400 when missing', async () => {
  const res = createMockRes();
  await createEvent({ body: { title: 'Only Title' }, user: { _id: 'o1', name: 'Org' } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test('updateEvent blocks reducing maxCapacity below confirmedCount', async () => {
  const origFind = Event.findById;
  Event.findById = async () => ({
    _id: 'e1',
    organizer: 'o1',
    status: 'draft',
    maxCapacity: 20,
    confirmedCount: 15,
  });

  try {
    const res = createMockRes();
    await updateEvent(
      { params: { id: 'e1' }, user: { _id: 'o1', role: 'organizer' }, body: { maxCapacity: 10 } },
      res
    );
    assert.equal(res.statusCode, 400);
    assert.ok(res.body.message.includes('confirmed registrations'));
  } finally {
    Event.findById = origFind;
  }
});

test('registerForEvent blocks admin and team events', async () => {
  const origFind = Event.findById;
  Event.findById = async () => ({
    _id: 'e1',
    status: 'published',
    eventType: 'Team',
  });

  try {
    const adminRes = createMockRes();
    await registerForEvent({ params: { id: 'e1' }, user: { _id: 'a1', role: 'admin' } }, adminRes);
    assert.equal(adminRes.statusCode, 403);

    const teamRes = createMockRes();
    await registerForEvent({ params: { id: 'e1' }, user: { _id: 's1', role: 'student' } }, teamRes);
    assert.equal(teamRes.statusCode, 400);
  } finally {
    Event.findById = origFind;
  }
});

test('registerForEvent atomically claims confirmed seat when available', async () => {
  const origFind = Event.findById;
  const origFindUpdate = Event.findOneAndUpdate;
  const origRegFind = Registration.findOne;
  const origRegCreate = Registration.create;
  const origNotifCreate = Notification.create;

  Event.findById = async () => ({
    _id: 'e1',
    title: 'AI Lab',
    venue: 'Lab 101',
    status: 'published',
    eventType: 'Individual',
    registrationStartDate: new Date(Date.now() - 3600000),
    registrationDeadline: new Date(Date.now() + 86400000),
  });
  Registration.findOne = async () => null;
  Event.findOneAndUpdate = async () => ({
    _id: 'e1',
    confirmedCount: 1,
    currentRegistrations: 1,
    maxCapacity: 10,
  });
  Registration.create = async (doc) => ({ _id: 'reg1', ...doc });
  Notification.create = async () => ({});

  try {
    const res = createMockRes();
    await registerForEvent({ params: { id: 'e1' }, user: { _id: 's1', role: 'student' } }, res);
    assert.equal(res.statusCode, 201);
    assert.equal(res.body.data.status, 'confirmed');
    assert.equal(res.body.data.isRegistered, true);
  } finally {
    Event.findById = origFind;
    Event.findOneAndUpdate = origFindUpdate;
    Registration.findOne = origRegFind;
    Registration.create = origRegCreate;
    Notification.create = origNotifCreate;
  }
});

test('registerForEvent enrolls on waitlist when full and enforces waitlistCapacity', async () => {
  const origFind = Event.findById;
  const origFindUpdate = Event.findOneAndUpdate;
  const origRegFind = Registration.findOne;
  const origRegCount = Registration.countDocuments;
  const origRegCreate = Registration.create;

  Event.findById = async () => ({
    _id: 'e1',
    title: 'AI Lab',
    status: 'published',
    eventType: 'Individual',
    maxCapacity: 2,
    confirmedCount: 2,
    currentRegistrations: 2,
    waitlistEnabled: true,
    waitlistCapacity: 2,
  });
  Registration.findOne = async () => null;
  Event.findOneAndUpdate = async () => null;

  try {
    Registration.countDocuments = async () => 2;
    const fullRes = createMockRes();
    await registerForEvent({ params: { id: 'e1' }, user: { _id: 's1', role: 'student' } }, fullRes);
    assert.equal(fullRes.statusCode, 400);
    assert.ok(fullRes.body.message.includes('waitlist'));

    Registration.countDocuments = async () => 1;
    Registration.create = async (doc) => ({ _id: 'w1', createdAt: new Date(), ...doc });
    const waitRes = createMockRes();
    await registerForEvent({ params: { id: 'e1' }, user: { _id: 's1', role: 'student' } }, waitRes);
    assert.equal(waitRes.statusCode, 201);
    assert.equal(waitRes.body.data.status, 'waitlisted');
    assert.equal(waitRes.body.data.isWaitlisted, true);
  } finally {
    Event.findById = origFind;
    Event.findOneAndUpdate = origFindUpdate;
    Registration.findOne = origRegFind;
    Registration.countDocuments = origRegCount;
    Registration.create = origRegCreate;
  }
});

test('unregisterFromEvent cancels confirmed seat and promotes next waitlisted user', async () => {
  const origFind = Event.findById;
  const origRegFind = Registration.findOne;
  const origEventUpdate = Event.findOneAndUpdate;
  const origRegUpdate = Registration.findOneAndUpdate;
  const origNotifCreate = Notification.create;

  let savedStatus = null;
  Event.findById = async () => ({ _id: 'e1', title: 'AI Lab', organizer: 'o1', maxCapacity: 2 });
  Registration.findOne = async () => ({
    _id: 'r1',
    status: 'confirmed',
    save: async function save() {
      savedStatus = this.status;
    },
  });
  Event.findOneAndUpdate = async () => ({
    _id: 'e1',
    title: 'AI Lab',
    organizer: 'o1',
    confirmedCount: 2,
    currentRegistrations: 2,
    maxCapacity: 2,
  });
  Registration.findOneAndUpdate = async () => ({
    _id: 'r2',
    participant: 's2',
    status: 'confirmed',
  });
  Notification.create = async () => ({});

  try {
    const res = createMockRes();
    await unregisterFromEvent({ params: { id: 'e1' }, user: { _id: 's1' } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(savedStatus, 'cancelled');
    assert.equal(res.body.data.isRegistered, false);
  } finally {
    Event.findById = origFind;
    Registration.findOne = origRegFind;
    Event.findOneAndUpdate = origEventUpdate;
    Registration.findOneAndUpdate = origRegUpdate;
    Notification.create = origNotifCreate;
  }
});

test('getEventWaitlist denies non-owner non-admin users', async () => {
  const origFind = Event.findById;
  Event.findById = async () => ({ _id: 'e1', organizer: 'owner-1' });
  try {
    const res = createMockRes();
    await getEventWaitlist({ params: { id: 'e1' }, user: { _id: 'other-1', role: 'organizer' } }, res);
    assert.equal(res.statusCode, 403);
  } finally {
    Event.findById = origFind;
  }
});

test('promoteWaitlistRegistration promotes student and updates counts', async () => {
  const origFind = Event.findById;
  const origRegUpdate = Registration.findOneAndUpdate;
  const origEventUpdate = Event.findByIdAndUpdate;
  const origNotifCreate = Notification.create;

  Event.findById = async () => ({ _id: 'e1', title: 'Lab', organizer: 'o1' });
  Registration.findOneAndUpdate = async () => ({ _id: 'r2', participant: 's2', status: 'confirmed' });
  Event.findByIdAndUpdate = async () => ({
    _id: 'e1',
    title: 'Lab',
    organizer: 'o1',
    confirmedCount: 3,
    currentRegistrations: 3,
    maxCapacity: 5,
  });
  Notification.create = async () => ({});

  try {
    const res = createMockRes();
    await promoteWaitlistRegistration(
      { params: { id: 'e1', registrationId: 'r2' }, user: { _id: 'o1', role: 'organizer' } },
      res
    );
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.confirmedCount, 3);
  } finally {
    Event.findById = origFind;
    Registration.findOneAndUpdate = origRegUpdate;
    Event.findByIdAndUpdate = origEventUpdate;
    Notification.create = origNotifCreate;
  }
});

test('getEventCategories aggregates published event counts', async () => {
  const origAgg = Event.aggregate;
  Event.aggregate = async () => [{ _id: 'Workshop', count: 4 }];
  try {
    const res = createMockRes();
    await getEventCategories({}, res);
    assert.equal(res.statusCode, 200);
    const workshop = res.body.data.find((c) => c.name === 'Workshop');
    assert.equal(workshop.count, 4);
  } finally {
    Event.aggregate = origAgg;
  }
});

