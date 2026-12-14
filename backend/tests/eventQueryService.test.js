import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPublicEventQuery,
  resolveEventSort,
  normalizePagination,
} from '../src/services/eventQueryService.js';

test('buildPublicEventQuery defaults to published status and applies filters', () => {
  const now = new Date('2027-01-10T00:00:00Z');
  const query = buildPublicEventQuery(
    {
      category: 'Hackathon',
      department: 'Computer Science',
      academicYear: '3rd Year',
      eventType: 'Team',
      isPaid: 'false',
      isOnline: 'true',
      registrationOpenOnly: 'true',
      availableSeatsOnly: 'true',
      search: 'AI+ML',
    },
    now
  );

  assert.equal(query.status, 'published');
  assert.equal(query.category, 'Hackathon');
  assert.deepEqual(query.departmentRestrictions, { $in: ['All Departments', 'Computer Science'] });
  assert.deepEqual(query.academicYearRestrictions, { $in: ['All Years', '3rd Year'] });
  assert.equal(query.eventType, 'Team');
  assert.equal(query.isPaid, false);
  assert.equal(query.isOnline, true);
  assert.deepEqual(query.registrationStartDate, { $lte: now });
  assert.deepEqual(query.registrationDeadline, { $gte: now });
  assert.deepEqual(query.$expr, { $lt: ['$confirmedCount', '$maxCapacity'] });
  assert.equal(query.$or[0].title.$regex, 'AI\\+ML');
});

test('buildPublicEventQuery includes cancelled when requested and applies date range', () => {
  const query = buildPublicEventQuery({
    includeCancelled: 'true',
    dateFrom: '2027-02-01',
    dateTo: '2027-02-28',
  });

  assert.deepEqual(query.status, { $in: ['published', 'cancelled'] });
  assert.ok(query.eventDate.$gte instanceof Date);
  assert.ok(query.eventDate.$lte instanceof Date);
});

test('resolveEventSort maps all supported sort modes', () => {
  assert.deepEqual(resolveEventSort('date_desc'), { eventDate: -1 });
  assert.deepEqual(resolveEventSort('deadline_asc'), { registrationDeadline: 1 });
  assert.deepEqual(resolveEventSort('popularity'), { currentRegistrations: -1 });
  assert.deepEqual(resolveEventSort('capacity'), { maxCapacity: -1 });
  assert.deepEqual(resolveEventSort('unknown'), { eventDate: 1 });
});

test('normalizePagination bounds page and limit safely', () => {
  assert.deepEqual(normalizePagination(-5, 200), { pageNum: 1, limitNum: 50, skip: 0 });
  assert.deepEqual(normalizePagination(3, 10), { pageNum: 3, limitNum: 10, skip: 20 });
});
