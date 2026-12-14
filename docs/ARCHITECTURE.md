# EVENTRA System Architecture

## 1. High-Level Topology
EVENTRA follows a decoupled MERN architecture:
- **Frontend SPA (`frontend/`):** React 19 + Vite + Tailwind CSS v4 with route-level `React.lazy` code-splitting, `ErrorBoundary` fault isolation, and centralized Axios interceptors (`src/api/apiClient.js`).
- **Backend REST API (`backend/`):** Node.js ESM + Express 5 (`src/app.js` factory decoupled from `src/server.js` lifecycle) + Mongoose 9 ODM.
- **Database:** MongoDB with compound indexes for public event discovery, FIFO waitlist ordering, unread notifications, bookmarks, and audit timelines.

## 2. Concurrency & Waitlist State Machine
Seat allocation avoids check-then-act race conditions by using atomic conditional updates:

```text
POST /api/events/:id/register
  └─▶ Event.findOneAndUpdate(
        { _id, $expr: { $lt: ['$confirmedCount', '$maxCapacity'] } },
        { $inc: { confirmedCount: 1, currentRegistrations: 1 } }
      )
        ├─ Matched ──▶ Create/Reactivate Registration(status='confirmed')
        └─ Null (Full) ──▶ Check waitlistEnabled & waitlistCapacity
                             └─▶ Create Registration(status='waitlisted')
```

When a confirmed attendee cancels (`DELETE /api/events/:id/register`) or capacity increases (`PUT /api/events/:id`), `waitlistService.promoteNextInLine(eventId)` atomically claims an open seat, promotes the oldest `waitlisted` registration (`{ event, status: 'waitlisted' }` sorted by `createdAt: 1`), and dispatches a `WAITLIST_PROMOTED` notification.

## 3. Service Layer Separation
- `services/waitlistService.js`: Atomic seat claim, FIFO promotion, rollback on empty queue, and promotion alerts.
- `services/registrationService.js`: Individual seat claim, cancelled re-registration, and cancellation orchestration.
- `services/eventQueryService.js`: Escaped regex search, filter query builder, sort mapping, and bounded pagination.
- `services/recommendationService.js`: Deterministic rule-based scoring (`+40` interest, `+20` open window, `+15` seats, `+15` department, `+10` upcoming).
- `services/notificationService.js`: Targeted user and admin notification dispatch.
- `services/auditService.js`: Immutable event governance audit trail recording and retrieval.
