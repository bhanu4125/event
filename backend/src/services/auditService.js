import EventAuditLog from '../models/EventAuditLog.js';

export const recordEventAudit = async ({
  eventId,
  action,
  previousStatus = '',
  newStatus,
  userId,
  comments = '',
}) => {
  if (!eventId || !action || !newStatus || !userId) return null;
  try {
    return await EventAuditLog.create({
      event: eventId,
      action,
      previousStatus,
      newStatus,
      performedBy: userId,
      comments,
    });
  } catch (err) {
    console.error('Audit log error:', err.message);
    return null;
  }
};

export const getEventAuditTimeline = async (eventId) => {
  if (!eventId) return [];
  return EventAuditLog.find({ event: eventId })
    .populate('performedBy', 'name email role')
    .sort({ createdAt: -1 });
};

