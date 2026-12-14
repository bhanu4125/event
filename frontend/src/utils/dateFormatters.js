export const formatEventDate = (dateInput, locale = 'en-IN') => {
  if (!dateInput) return 'TBD';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Invalid Date';

  return date.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatEventTime = (dateInput, locale = 'en-IN') => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const isUpcomingEvent = (dateInput, referenceDate = new Date()) => {
  if (!dateInput) return false;
  const target = new Date(dateInput);
  if (Number.isNaN(target.getTime())) return false;
  return target.getTime() >= referenceDate.getTime();
};

export const formatRelativeTime = (dateInput, referenceDate = new Date()) => {
  if (!dateInput) return '';
  const target = new Date(dateInput);
  if (Number.isNaN(target.getTime())) return '';

  const diffSeconds = Math.round((target.getTime() - referenceDate.getTime()) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  if (absSeconds < 60) return 'just now';
  const minutes = Math.round(absSeconds / 60);
  if (minutes < 60) return diffSeconds < 0 ? `${minutes}m ago` : `in ${minutes}m`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return diffSeconds < 0 ? `${hours}h ago` : `in ${hours}h`;

  const days = Math.round(hours / 24);
  return diffSeconds < 0 ? `${days}d ago` : `in ${days}d`;
};

export const formatSeatSummary = (confirmedCount = 0, maxCapacity = null) => {
  const confirmed = Math.max(0, Number(confirmedCount) || 0);
  if (!maxCapacity || Number(maxCapacity) <= 0) {
    return `${confirmed} registered`;
  }
  const cap = Number(maxCapacity);
  const remaining = Math.max(0, cap - confirmed);
  return `${confirmed} / ${cap} seats (${remaining} left)`;
};
