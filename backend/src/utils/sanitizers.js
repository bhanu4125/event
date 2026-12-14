export const sanitizeString = (value = '', maxLength = 500) =>
  String(value ?? '')
    .trim()
    .slice(0, maxLength);

export const sanitizeEmail = (email = '') =>
  String(email ?? '')
    .trim()
    .toLowerCase();

export const sanitizeStringArray = (items = [], maxItems = 20, maxItemLength = 60) => {
  if (!Array.isArray(items)) return [];
  const unique = new Set();
  for (const item of items) {
    const cleaned = sanitizeString(item, maxItemLength);
    if (cleaned) {
      unique.add(cleaned);
    }
    if (unique.size >= maxItems) break;
  }
  return [...unique];
};

export const parseBooleanFlag = (value, defaultValue = false) => {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === '1') return true;
  if (value === 'false' || value === '0') return false;
  return defaultValue;
};

export const parsePositiveInt = (value, defaultValue = 1, max = Number.MAX_SAFE_INTEGER) => {
  const parsed = parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return defaultValue;
  return Math.min(max, parsed);
};

export const sanitizeEventFilters = (query = {}) => ({
  search: sanitizeString(query.search, 120),
  category: sanitizeString(query.category || 'All', 40),
  department: sanitizeString(query.department || 'All', 80),
  eventType: sanitizeString(query.eventType || 'All', 30),
  sortBy: sanitizeString(query.sortBy || 'date_asc', 30),
  page: parsePositiveInt(query.page, 1, 10000),
  limit: parsePositiveInt(query.limit, 9, 50),
});
