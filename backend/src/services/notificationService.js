import Notification from '../models/Notification.js';
import User from '../models/User.js';

export const sendNotification = async ({
  recipientId,
  senderId,
  title,
  message,
  type = 'system',
  eventId,
}) => {
  if (!recipientId || !title || !message) return null;
  try {
    return await Notification.create({
      recipient: recipientId,
      sender: senderId,
      title,
      message,
      type,
      event: eventId,
    });
  } catch (err) {
    console.error('Notification creation error:', err.message);
    return null;
  }
};

export const notifyAdmins = async ({ senderId, title, message, type = 'system', eventId }) => {
  try {
    const admins = await User.find({ role: 'admin' }).select('_id');
    const results = [];
    for (const admin of admins) {
      const created = await sendNotification({
        recipientId: admin._id,
        senderId,
        title,
        message,
        type,
        eventId,
      });
      if (created) results.push(created);
    }
    return results;
  } catch (err) {
    console.error('Notify admins error:', err.message);
    return [];
  }
};

