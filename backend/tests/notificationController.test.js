import test from 'node:test';
import assert from 'node:assert/strict';
import Notification from '../src/models/Notification.js';
import {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from '../src/controllers/notificationController.js';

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

test('getMyNotifications returns notifications and unreadCount', async () => {
  const origFind = Notification.find;
  const origCount = Notification.countDocuments;

  Notification.find = () => ({
    populate: () => ({
      populate: () => ({
        sort: () => ({
          limit: async () => [{ _id: 'n1', title: 'Alert', isRead: false }],
        }),
      }),
    }),
  });
  Notification.countDocuments = async () => 1;

  try {
    const res = createMockRes();
    await getMyNotifications({ user: { _id: 'u1' } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.unreadCount, 1);
    assert.equal(res.body.data.length, 1);
  } finally {
    Notification.find = origFind;
    Notification.countDocuments = origCount;
  }
});

test('markAsRead returns 404 when notification is not owned or missing', async () => {
  const origFindUpdate = Notification.findOneAndUpdate;
  Notification.findOneAndUpdate = async () => null;
  try {
    const res = createMockRes();
    await markAsRead({ params: { id: 'n99' }, user: { _id: 'u1' } }, res);
    assert.equal(res.statusCode, 404);
  } finally {
    Notification.findOneAndUpdate = origFindUpdate;
  }
});

test('markAllAsRead updates all notifications for recipient', async () => {
  const origUpdateMany = Notification.updateMany;
  let calledFilter = null;
  Notification.updateMany = async (filter) => {
    calledFilter = filter;
  };
  try {
    const res = createMockRes();
    await markAllAsRead({ user: { _id: 'u1' } }, res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(calledFilter, { recipient: 'u1' });
  } finally {
    Notification.updateMany = origUpdateMany;
  }
});

test('deleteNotification enforces recipient ownership', async () => {
  const origDelete = Notification.findOneAndDelete;
  Notification.findOneAndDelete = async (query) =>
    query.recipient === 'u1' ? { _id: query._id } : null;

  try {
    const res404 = createMockRes();
    await deleteNotification({ params: { id: 'n1' }, user: { _id: 'u2' } }, res404);
    assert.equal(res404.statusCode, 404);

    const res200 = createMockRes();
    await deleteNotification({ params: { id: 'n1' }, user: { _id: 'u1' } }, res200);
    assert.equal(res200.statusCode, 200);
  } finally {
    Notification.findOneAndDelete = origDelete;
  }
});

