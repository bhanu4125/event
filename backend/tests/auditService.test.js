import test from 'node:test';
import assert from 'node:assert/strict';
import EventAuditLog from '../src/models/EventAuditLog.js';
import { recordEventAudit, getEventAuditTimeline } from '../src/services/auditService.js';

test('recordEventAudit skips creation when required fields are missing', async () => {
  const res = await recordEventAudit({ eventId: 'e1', action: '', newStatus: 'draft', userId: 'u1' });
  assert.equal(res, null);
});

test('recordEventAudit creates audit log entry', async () => {
  const origCreate = EventAuditLog.create;
  let captured = null;
  EventAuditLog.create = async (doc) => {
    captured = doc;
    return { _id: 'log1', ...doc };
  };
  try {
    const res = await recordEventAudit({
      eventId: 'e1',
      action: 'event_approved',
      previousStatus: 'pending_approval',
      newStatus: 'approved',
      userId: 'a1',
      comments: 'Looks good',
    });
    assert.equal(res._id, 'log1');
    assert.equal(captured.newStatus, 'approved');
  } finally {
    EventAuditLog.create = origCreate;
  }
});

test('getEventAuditTimeline queries sorted audit logs', async () => {
  const origFind = EventAuditLog.find;
  EventAuditLog.find = () => ({
    populate: () => ({
      sort: async () => [{ _id: 'log1', action: 'event_published' }],
    }),
  });
  try {
    const logs = await getEventAuditTimeline('e1');
    assert.equal(logs.length, 1);
    assert.equal(logs[0].action, 'event_published');
  } finally {
    EventAuditLog.find = origFind;
  }
});

