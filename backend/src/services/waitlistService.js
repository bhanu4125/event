import Event from '../models/Event.js';
import Registration from '../models/Registration.js';

export const promoteNextInLine = async (eventId) => {
  // Atomically claim an available seat before promoting to prevent overbooking
  const claimedEvent = await Event.findOneAndUpdate(
    { _id: eventId, $expr: { $lt: ['$confirmedCount', '$maxCapacity'] } },
    { $inc: { confirmedCount: 1, currentRegistrations: 1 } },
    { new: true }
  );

  if (!claimedEvent) {
    return null;
  }

  const promoted = await Registration.findOneAndUpdate(
    { event: eventId, status: 'waitlisted' },
    { $set: { status: 'confirmed', promotedAt: new Date() } },
    { sort: { createdAt: 1 }, new: true }
  );

  if (!promoted) {
    // Release the claimed seat if no waitlisted registration was found
    await Event.findByIdAndUpdate(eventId, {
      $inc: { confirmedCount: -1, currentRegistrations: -1 },
    });
    return null;
  }

  return { registration: promoted, event: claimedEvent };
};
