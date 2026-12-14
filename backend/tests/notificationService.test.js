import test from 'node:test';
import assert from 'node:assert/strict';
import Notification from '../src/models/Notification.js';
import User from '../src/models/User.js';
import { sendNotification, notifyAdmins } from '../src/services/notificationService.js';

test('sendNotification returns null when required fields are missing', async () => {
  const result = await sendNotification({ recipientId: '', title: 'Hi', message: 'Body' });
  assert.equal(result, null);
});

test('sendNotification creates notification document', async () => {
  const origCreate = Notification.create;
  let created = null;
  Notification.create = async (doc) => {
    created = doc;
    return { _id: 'n1', ...doc };
  };
  try {
    const res = await sendNotification({
      recipientId: 'u1',
      senderId: 'u2',
      title: 'Approved',
      message: 'Event approved',
      type: 'event_approved',
      eventId: 'e1',
    });
    assert.equal(res._id, 'n1');
    assert.equal(created.recipient, 'u1');
    assert.equal(created.type, 'event_approved');
  } finally {
    Notification.create = origCreate;
  }
});

test('notifyAdmins sends notifications to all admin users', async () => {
  const origFind = User.find;
  const origCreate = Notification.create;
  const recipients = [];

  User.find = () => ({ select: async () => [{ _id: 'a1' }, { _id: 'a2' }] });
  Notification.create = async (doc) => {
    recipients.push(doc.recipient);
    return doc;
  };

  try {
    const res = await notifyAdmins({
      senderId: 'org1',
      title: 'Review',
      message: 'New event submitted',
      type: 'event_submitted',
      eventId: 'e1',
    });
    assert.equal(res.length, 2);
    assert.deepEqual(recipients, ['a1', 'a2']);
  } finally {
    User.find = origFind;
    Notification.create = origCreate;
  }
});

