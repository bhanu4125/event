import test from 'node:test';
import assert from 'node:assert/strict';
import Team from '../src/models/Team.js';
import TeamInvitation from '../src/models/TeamInvitation.js';
import JoinRequest from '../src/models/JoinRequest.js';
import Notification from '../src/models/Notification.js';
import {
  getTeams,
  getMyTeams,
  updateTeam,
  leaveTeam,
  removeMember,
  transferLeadership,
  respondInvitation,
  respondJoinRequest,
} from '../src/controllers/teamController.js';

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

test('getTeams returns recruiting teams with count', async () => {
  const origFind = Team.find;
  Team.find = () => ({
    populate: () => ({
      populate: () => ({
        populate: () => ({
          sort: async () => [
            {
              _id: 't1',
              name: 'Neural Hackers',
              members: [{ user: 'u1' }],
              event: { maxTeamSize: 4 },
              toObject() {
                return { _id: 't1', name: 'Neural Hackers' };
              },
            },
          ],
        }),
      }),
    }),
  });
  try {
    const res = createMockRes();
    await getTeams({ query: {} }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.count, 1);
  } finally {
    Team.find = origFind;
  }
});

test('getMyTeams returns teams for authenticated member', async () => {
  const origFind = Team.find;
  Team.find = () => ({
    populate: () => ({
      populate: () => ({
        populate: () => ({
          populate: () => ({
            sort: async () => [{ _id: 't1', name: 'CloudSync' }],
          }),
        }),
      }),
    }),
  });
  try {
    const res = createMockRes();
    await getMyTeams({ user: { _id: 'u1' } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.length, 1);
  } finally {
    Team.find = origFind;
  }
});

test('updateTeam rejects non-leader modifications with 403', async () => {
  const origFind = Team.findById;
  Team.findById = async () => ({ _id: 't1', leader: 'leader-1', status: 'forming' });
  try {
    const res = createMockRes();
    await updateTeam(
      { params: { id: 't1' }, user: { _id: 'other-2' }, body: { name: 'New Name' } },
      res
    );
    assert.equal(res.statusCode, 403);
  } finally {
    Team.findById = origFind;
  }
});

test('leaveTeam blocks team leader from leaving without transferring leadership', async () => {
  const origFind = Team.findById;
  Team.findById = async () => ({
    _id: 't1',
    leader: 'u1',
    status: 'forming',
    members: [{ user: 'u1' }, { user: 'u2' }],
  });
  try {
    const res = createMockRes();
    await leaveTeam({ params: { id: 't1' }, user: { _id: 'u1' } }, res);
    assert.equal(res.statusCode, 400);
    assert.ok(res.body.message.toLowerCase().includes('transfer'));
  } finally {
    Team.findById = origFind;
  }
});

test('removeMember blocks removing team leader or after registration', async () => {
  const origFind = Team.findById;
  Team.findById = async () => ({
    _id: 't1',
    leader: 'u1',
    status: 'registered',
    members: [{ user: 'u1' }, { user: 'u2' }],
  });
  try {
    const res = createMockRes();
    await removeMember(
      { params: { id: 't1', memberUserId: 'u2' }, user: { _id: 'u1' } },
      res
    );
    assert.equal(res.statusCode, 400);
  } finally {
    Team.findById = origFind;
  }
});

test('transferLeadership updates team leader when target is a member', async () => {
  const origFind = Team.findById;
  const origNotif = Notification.create;
  let newLeader = null;
  Team.findById = async () => ({
    _id: 't1',
    name: 'Squad',
    leader: 'u1',
    event: 'e1',
    members: [{ user: 'u1' }, { user: 'u2' }],
    save: async function save() {
      newLeader = this.leader;
    },
  });
  Notification.create = async () => ({});

  try {
    const res = createMockRes();
    await transferLeadership(
      { params: { id: 't1' }, user: { _id: 'u1' }, body: { newLeaderId: 'u2' } },
      res
    );
    assert.equal(res.statusCode, 200);
    assert.equal(newLeader, 'u2');
  } finally {
    Team.findById = origFind;
    Notification.create = origNotif;
  }
});

test('respondInvitation rejects unauthorized recipient with 403', async () => {
  const origInvFind = TeamInvitation.findById;
  TeamInvitation.findById = async () => ({
    _id: 'inv1',
    recipient: 'u2',
    status: 'pending',
  });
  try {
    const res = createMockRes();
    await respondInvitation(
      { params: { id: 'inv1' }, user: { _id: 'u99' }, body: { action: 'accept' } },
      res
    );
    assert.equal(res.statusCode, 403);
  } finally {
    TeamInvitation.findById = origInvFind;
  }
});

test('respondJoinRequest rejects non-leader with 403', async () => {
  const origReqFind = JoinRequest.findById;
  const origTeamFind = Team.findById;
  JoinRequest.findById = async () => ({
    _id: 'jr1',
    status: 'pending',
    team: 't1',
  });
  Team.findById = async () => ({ _id: 't1', leader: 'u1' });
  try {
    const res = createMockRes();
    await respondJoinRequest(
      { params: { id: 'jr1' }, user: { _id: 'u2' }, body: { action: 'accept' } },
      res
    );
    assert.equal(res.statusCode, 403);
  } finally {
    JoinRequest.findById = origReqFind;
    Team.findById = origTeamFind;
  }
});
