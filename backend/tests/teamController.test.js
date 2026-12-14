import test from 'node:test';
import assert from 'node:assert/strict';
import Team from '../src/models/Team.js';
import Event from '../src/models/Event.js';
import Registration from '../src/models/Registration.js';
import Notification from '../src/models/Notification.js';
import { createTeam, registerTeam } from '../src/controllers/teamController.js';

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

test('createTeam blocks admin role and invalid eventId', async () => {
  const adminRes = createMockRes();
  await createTeam(
    { user: { _id: 'a1', role: 'admin' }, body: { name: 'Alpha', eventId: '507f1f77bcf86cd799439011' } },
    adminRes
  );
  assert.equal(adminRes.statusCode, 403);

  const badIdRes = createMockRes();
  await createTeam(
    { user: { _id: 's1', role: 'student' }, body: { name: 'Alpha', eventId: 'bad-id' } },
    badIdRes
  );
  assert.equal(badIdRes.statusCode, 400);
});

test('registerTeam enforces minTeamSize and leader-only access', async () => {
  const origTeamFind = Team.findById;
  const origEventFind = Event.findById;

  Team.findById = () => ({
    populate: async () => ({
      _id: 't1',
      name: 'Builders',
      leader: 'u1',
      event: 'e1',
      status: 'forming',
      members: [{ user: { _id: 'u1', name: 'Lead', email: 'lead@e.edu' }, role: 'Lead' }],
    }),
  });
  Event.findById = async () => ({
    _id: 'e1',
    status: 'published',
    eventType: 'Team',
    registrationDeadline: new Date(Date.now() + 86400000),
    minTeamSize: 2,
    maxTeamSize: 4,
  });

  try {
    const nonLeaderRes = createMockRes();
    await registerTeam({ params: { id: 't1' }, user: { _id: 'u2', role: 'student' } }, nonLeaderRes);
    assert.equal(nonLeaderRes.statusCode, 403);

    const tooSmallRes = createMockRes();
    await registerTeam({ params: { id: 't1' }, user: { _id: 'u1', role: 'student' } }, tooSmallRes);
    assert.equal(tooSmallRes.statusCode, 400);
    assert.ok(tooSmallRes.body.message.includes('minimum of 2'));
  } finally {
    Team.findById = origTeamFind;
    Event.findById = origEventFind;
  }
});

test('registerTeam enrolls team on waitlist when event is full', async () => {
  const origTeamFind = Team.findById;
  const origEventFind = Event.findById;
  const origEventUpdate = Event.findOneAndUpdate;
  const origRegFind = Registration.findOne;
  const origRegCount = Registration.countDocuments;
  const origRegCreate = Registration.create;
  const origNotifCreate = Notification.create;

  let savedTeam = false;
  Team.findById = () => ({
    populate: async () => ({
      _id: 't1',
      name: 'Builders',
      leader: 'u1',
      event: 'e1',
      status: 'forming',
      members: [
        { user: { _id: 'u1', name: 'Lead', email: 'lead@e.edu' }, role: 'Lead' },
        { user: { _id: 'u2', name: 'Dev', email: 'dev@e.edu' }, role: 'Dev' },
      ],
      save: async () => {
        savedTeam = true;
      },
    }),
  });
  Event.findById = async () => ({
    _id: 'e1',
    title: 'Hackathon',
    status: 'published',
    eventType: 'Team',
    registrationDeadline: new Date(Date.now() + 86400000),
    minTeamSize: 2,
    maxTeamSize: 4,
    waitlistEnabled: true,
    waitlistCapacity: 5,
  });
  Registration.findOne = async () => null;
  Event.findOneAndUpdate = async () => null;
  Registration.countDocuments = async () => 1;
  Registration.create = async (doc) => ({ _id: 'r1', ...doc });
  Notification.create = async () => ({});

  try {
    const res = createMockRes();
    await registerTeam({ params: { id: 't1' }, user: { _id: 'u1', role: 'student' } }, res);
    assert.equal(res.statusCode, 201);
    assert.equal(res.body.data.status, 'waitlisted');
    assert.equal(savedTeam, true);
  } finally {
    Team.findById = origTeamFind;
    Event.findById = origEventFind;
    Event.findOneAndUpdate = origEventUpdate;
    Registration.findOne = origRegFind;
    Registration.countDocuments = origRegCount;
    Registration.create = origRegCreate;
    Notification.create = origNotifCreate;
  }
});

