import { escapeRegex } from '../utils/regex.js';

export const buildPublicEventQuery = (params = {}, now = new Date()) => {
  const {
    search,
    category,
    department,
    academicYear,
    eventType,
    isPaid,
    isOnline,
    dateFrom,
    dateTo,
    registrationOpenOnly,
    availableSeatsOnly,
    includeCancelled,
  } = params;

  const query = {};

  if (includeCancelled === 'true') {
    query.status = { $in: ['published', 'cancelled'] };
  } else {
    query.status = 'published';
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  if (department && department !== 'All') {
    query.departmentRestrictions = { $in: ['All Departments', department] };
  }

  if (academicYear && academicYear !== 'All') {
    query.academicYearRestrictions = { $in: ['All Years', academicYear] };
  }

  if (eventType && eventType !== 'All') {
    query.eventType = eventType;
  }

  if (isPaid !== undefined && isPaid !== 'All') {
    query.isPaid = isPaid === 'true' || isPaid === true;
  }

  if (isOnline !== undefined && isOnline !== 'All') {
    query.isOnline = isOnline === 'true' || isOnline === true;
  }

  if (dateFrom || dateTo) {
    query.eventDate = {};
    if (dateFrom) query.eventDate.$gte = new Date(dateFrom);
    if (dateTo) query.eventDate.$lte = new Date(dateTo);
  }

  if (registrationOpenOnly === 'true' || registrationOpenOnly === true) {
    query.registrationStartDate = { $lte: now };
    query.registrationDeadline = { $gte: now };
  }

  if (availableSeatsOnly === 'true' || availableSeatsOnly === true) {
    query.$expr = { $lt: ['$confirmedCount', '$maxCapacity'] };
  }

  if (search && String(search).trim()) {
    const escapedSearch = escapeRegex(String(search).trim());
    query.$or = [
      { title: { $regex: escapedSearch, $options: 'i' } },
      { shortDescription: { $regex: escapedSearch, $options: 'i' } },
      { detailedDescription: { $regex: escapedSearch, $options: 'i' } },
      { venue: { $regex: escapedSearch, $options: 'i' } },
    ];
  }

  return query;
};

export const resolveEventSort = (sortBy = 'date_asc') => {
  switch (sortBy) {
    case 'date_desc':
      return { eventDate: -1 };
    case 'deadline_asc':
      return { registrationDeadline: 1 };
    case 'popularity':
      return { currentRegistrations: -1 };
    case 'capacity':
      return { maxCapacity: -1 };
    default:
      return { eventDate: 1 };
  }
};

export const normalizePagination = (page = 1, limit = 9, maxLimit = 50) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(maxLimit, Math.max(1, parseInt(limit, 10) || 9));
  return {
    pageNum,
    limitNum,
    skip: (pageNum - 1) * limitNum,
  };
};
