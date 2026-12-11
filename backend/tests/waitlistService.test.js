import test from 'node:test';
import assert from 'node:assert/strict';
import Event from '../src/models/Event.js';
import Registration from '../src/models/Registration.js';
import Notification from '../src/models/Notification.js';
import { promoteNextInLine, notifyWaitlistPromotion } from '../src/services/waitlistService.js';

test('promoteNextInLine returns null when no seats can be claimed', async () => {
  const originalFind = Event.findOneAndUpdate;
  Event.findOneAndUpdate = async () => null;
  try {
    const result = await promoteNextInLine('evt-full');
    assert.equal(result, null);
  } finally {
    Event.findOneAndUpdate = originalFind;
  }
});

test('promoteNextInLine rolls back seat claim when waitlist is empty', async () => {
  const originalEventFind = Event.findOneAndUpdate;
  const originalEventUpdate = Event.findByIdAndUpdate;
  const originalRegFind = Registration.findOneAndUpdate;

  let rollbackCalled = false;
  Event.findOneAndUpdate = async () => ({ _id: 'evt-1', title: 'Test Event', organizer: 'org-1' });
  Registration.findOneAndUpdate = async () => null;
  Event.findByIdAndUpdate = async (_id, update) => {
    if (update?.$inc?.confirmedCount === -1) {
      rollbackCalled = true;
    }
    return null;
  };

  try {
    const result = await promoteNextInLine('evt-1');
    assert.equal(result, null);
    assert.equal(rollbackCalled, true);
  } finally {
    Event.findOneAndUpdate = originalEventFind;
    Event.findByIdAndUpdate = originalEventUpdate;
    Registration.findOneAndUpdate = originalRegFind;
  }
});

test('notifyWaitlistPromotion creates notification for participant', async () => {
  const originalCreate = Notification.create;
  let captured = null;
  Notification.create = async (doc) => {
    captured = doc;
    return doc;
  };

  try {
    await notifyWaitlistPromotion(
      { participant: 'user-1' },
      { _id: 'evt-1', title: 'Workshop', organizer: 'org-1' }
    );
    assert.equal(captured.recipient, 'user-1');
    assert.equal(captured.type, 'WAITLIST_PROMOTED');
    assert.equal(captured.event, 'evt-1');
  } finally {
    Notification.create = originalCreate;
  }
});
