import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import { promoteNextInLine } from './waitlistService.js';
import { sendNotification } from './notificationService.js';

export const claimIndividualSeatOrWaitlist = async (event, userId) => {
  const existingRegistration = await Registration.findOne({
    event: event._id,
    $or: [{ participant: userId }, { 'teamMembers.user': userId }],
    status: { $in: ['confirmed', 'waitlisted'] },
  });

  if (existingRegistration) {
    const err = new Error(
      existingRegistration.status === 'waitlisted'
        ? 'You are already on the waitlist for this event.'
        : 'You are already registered for this event.'
    );
    err.statusCode = 400;
    throw err;
  }

  const cancelledRegistration = await Registration.findOne({
    event: event._id,
    participant: userId,
    status: 'cancelled',
  });

  // Atomically claim a confirmed seat if capacity allows
  const updatedEvent = await Event.findOneAndUpdate(
    { _id: event._id, $expr: { $lt: ['$confirmedCount', '$maxCapacity'] } },
    { $inc: { confirmedCount: 1, currentRegistrations: 1 } },
    { new: true }
  );

  if (updatedEvent) {
    let registration;
    if (cancelledRegistration) {
      cancelledRegistration.status = 'confirmed';
      cancelledRegistration.registeredAt = new Date();
      cancelledRegistration.cancelledAt = undefined;
      cancelledRegistration.promotedAt = undefined;
      registration = await cancelledRegistration.save();
    } else {
      registration = await Registration.create({
        event: event._id,
        registrationType: 'individual',
        participant: userId,
        status: 'confirmed',
        registeredAt: new Date(),
      });
    }

    await sendNotification({
      recipientId: userId,
      senderId: userId,
      title: 'Registration Confirmed!',
      message: `You have successfully registered for "${event.title}". Venue: ${event.venue || 'Campus Main Venue'}.`,
      type: 'registration_confirmed',
      eventId: event._id,
    });

    return {
      status: 'confirmed',
      registration,
      event: updatedEvent,
      waitlistPosition: null,
    };
  }

  if (!event.waitlistEnabled) {
    const err = new Error(
      `Event has reached maximum capacity (${event.maxCapacity} seats). No available seats remaining.`
    );
    err.statusCode = 400;
    throw err;
  }

  const currentWaitlistCount = await Registration.countDocuments({
    event: event._id,
    status: 'waitlisted',
  });

  if (
    event.waitlistCapacity !== null &&
    event.waitlistCapacity !== undefined &&
    currentWaitlistCount >= event.waitlistCapacity
  ) {
    const err = new Error(
      `Event and waitlist have reached full capacity (${event.waitlistCapacity} waitlisted).`
    );
    err.statusCode = 400;
    throw err;
  }

  if (cancelledRegistration) {
    await Registration.deleteOne({ _id: cancelledRegistration._id });
  }

  const waitlistedRegistration = await Registration.create({
    event: event._id,
    registrationType: 'individual',
    participant: userId,
    status: 'waitlisted',
    registeredAt: new Date(),
  });

  const waitlistPosition = await Registration.countDocuments({
    event: event._id,
    status: 'waitlisted',
    createdAt: { $lte: waitlistedRegistration.createdAt },
  });

  return {
    status: 'waitlisted',
    registration: waitlistedRegistration,
    event,
    waitlistPosition,
  };
};

export const cancelIndividualRegistration = async (event, userId) => {
  const registration = await Registration.findOne({
    event: event._id,
    participant: userId,
    status: { $in: ['confirmed', 'waitlisted'] },
  });

  if (!registration) {
    const err = new Error('No active registration or waitlist entry found for this event.');
    err.statusCode = 404;
    throw err;
  }

  const wasConfirmed = registration.status === 'confirmed';
  registration.status = 'cancelled';
  registration.cancelledAt = new Date();
  await registration.save();

  let updatedEvent = event;
  if (wasConfirmed) {
    updatedEvent =
      (await Event.findOneAndUpdate(
        { _id: event._id, confirmedCount: { $gt: 0 } },
        { $inc: { confirmedCount: -1, currentRegistrations: -1 } },
        { new: true }
      )) || event;

    const promotionResult = await promoteNextInLine(event._id);
    if (promotionResult?.event) {
      updatedEvent = promotionResult.event;
    }
  }

  return {
    wasConfirmed,
    event: updatedEvent,
  };
};
