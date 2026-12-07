import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Notification from '../models/Notification.js';

export const notifyWaitlistPromotion = async (registration, event) => {
  const recipientIds = [];
  if (registration.participant) {
    recipientIds.push(registration.participant);
  } else if (registration.teamMembers?.length) {
    registration.teamMembers.forEach((m) => {
      if (m.user) recipientIds.push(m.user);
    });
  } else if (registration.leader) {
    recipientIds.push(registration.leader);
  }

  for (const recipientId of recipientIds) {
    try {
      await Notification.create({
        recipient: recipientId,
        sender: event.organizer,
        title: 'Waitlist Spot Confirmed!',
        message: `A seat opened up for "${event.title}" and your registration has been automatically promoted to confirmed.`,
        type: 'WAITLIST_PROMOTED',
        event: event._id,
      });
    } catch (err) {
      console.error('Waitlist promotion notification error:', err.message);
    }
  }
};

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

  // Adjust seat count if a promoted team registration occupies multiple seats
  const extraSeats =
    promoted.registrationType === 'team' && promoted.teamMembers?.length > 1
      ? promoted.teamMembers.length - 1
      : 0;

  let finalEvent = claimedEvent;
  if (extraSeats > 0) {
    finalEvent = await Event.findByIdAndUpdate(
      eventId,
      { $inc: { confirmedCount: extraSeats, currentRegistrations: extraSeats } },
      { new: true }
    );
  }

  await notifyWaitlistPromotion(promoted, finalEvent);

  return { registration: promoted, event: finalEvent };
};
