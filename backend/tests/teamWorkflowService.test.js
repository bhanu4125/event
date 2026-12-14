import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateTeamSizeForEvent,
  buildTeamMemberSnapshot,
  canModifyTeamMembership,
  isTeamLeader,
} from '../src/services/teamWorkflowService.js';

test('validateTeamSizeForEvent enforces min and max team size bounds', () => {
  const event = { minTeamSize: 2, maxTeamSize: 4 };
  assert.equal(validateTeamSizeForEvent(1, event).valid, false);
  assert.equal(validateTeamSizeForEvent(5, event).valid, false);
  assert.equal(validateTeamSizeForEvent(3, event).valid, true);
});

test('buildTeamMemberSnapshot normalizes populated and flat member objects', () => {
  const snapshot = buildTeamMemberSnapshot([
    { user: { _id: 'u1', name: 'Alice', email: 'a@e.edu' }, role: 'Lead' },
    { user: 'u2', name: 'Bob', email: 'b@e.edu' },
  ]);
  assert.equal(snapshot.length, 2);
  assert.equal(snapshot[0].user, 'u1');
  assert.equal(snapshot[0].role, 'Lead');
  assert.equal(snapshot[1].role, 'Member');
});

test('canModifyTeamMembership blocks registered or missing teams', () => {
  assert.equal(canModifyTeamMembership(null).allowed, false);
  assert.equal(canModifyTeamMembership({ status: 'registered' }).allowed, false);
  assert.equal(canModifyTeamMembership({ status: 'forming' }).allowed, true);
});

test('isTeamLeader compares leader ObjectId safely', () => {
  assert.equal(isTeamLeader({ leader: 'u1' }, 'u1'), true);
  assert.equal(isTeamLeader({ leader: 'u1' }, 'u2'), false);
  assert.equal(isTeamLeader(null, 'u1'), false);
});
