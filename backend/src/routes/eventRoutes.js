import express from 'express';
import {
  createEvent,
  updateEvent,
  submitForApproval,
  approveEvent,
  rejectEvent,
  requestChanges,
  publishEvent,
  cancelEvent,
  getPublicEvents,
  getRecommendedEvents,
  getEventsCalendar,
  getOrganizerEvents,
  getAdminEvents,
  getEventById,
  getEventAuditLogs,
  registerForEvent,
  unregisterFromEvent,
  getEventRegistrationStatus,
  getEventWaitlist,
  promoteWaitlistRegistration,
  getEventCategories,
  getMyRegistrations,
  exportEventIcs,
  getEventAttendees,
  exportEventAttendeesCsv,
  getAdminAnalytics,
} from '../controllers/eventController.js';
import { protect, authorize, validateObjectId } from '../middleware/auth.js';

const router = express.Router();

// Public discovery routes
router.get('/public', getPublicEvents);
router.get('/categories', getEventCategories);
router.get('/recommended', getRecommendedEvents);
router.get('/calendar', getEventsCalendar);
router.get('/my-registrations', protect, getMyRegistrations);

// Organizer routes
router.get('/organizer/my-events', protect, authorize('organizer', 'admin'), getOrganizerEvents);
router.post('/', protect, authorize('organizer', 'admin'), createEvent);
router.put('/:id', protect, authorize('organizer', 'admin'), validateObjectId(), updateEvent);
router.post('/:id/submit', protect, authorize('organizer', 'admin'), validateObjectId(), submitForApproval);
router.post('/:id/publish', protect, authorize('organizer', 'admin'), validateObjectId(), publishEvent);

// Admin routes
router.get('/admin/all', protect, authorize('admin'), getAdminEvents);
router.get('/admin/analytics', protect, authorize('admin'), getAdminAnalytics);
router.post('/:id/approve', protect, authorize('admin'), validateObjectId(), approveEvent);
router.post('/:id/reject', protect, authorize('admin'), validateObjectId(), rejectEvent);
router.post('/:id/request-changes', protect, authorize('admin'), validateObjectId(), requestChanges);

// Shared protected routes
router.post('/:id/cancel', protect, authorize('organizer', 'admin'), validateObjectId(), cancelEvent);
router.get('/:id/audit-logs', protect, validateObjectId(), getEventAuditLogs);

// Registration & Live Count routes
router.get('/:id/registration-status', validateObjectId(), getEventRegistrationStatus);
router.get('/:id/ics', validateObjectId(), exportEventIcs);
router.get('/:id/attendees', protect, authorize('organizer', 'admin'), validateObjectId(), getEventAttendees);
router.get('/:id/attendees/export', protect, authorize('organizer', 'admin'), validateObjectId(), exportEventAttendeesCsv);
router.get('/:id/waitlist', protect, authorize('organizer', 'admin'), validateObjectId(), getEventWaitlist);
router.patch(
  '/:id/waitlist/:registrationId/promote',
  protect,
  authorize('organizer', 'admin'),
  validateObjectId('id'),
  validateObjectId('registrationId'),
  promoteWaitlistRegistration
);
router.post('/:id/register', protect, validateObjectId(), registerForEvent);
router.delete('/:id/register', protect, validateObjectId(), unregisterFromEvent);

router.get('/:id', validateObjectId(), getEventById);

export default router;
