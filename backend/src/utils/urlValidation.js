/**
 * Validates that an event poster URL uses http(s) or a local /uploads/ path
 * and does not exceed 2048 characters.
 */
export const isValidPosterUrl = (value) => {
  if (value === undefined || value === null || String(value).trim() === '') {
    return true; // Optional; defaults will be used
  }

  const trimmed = String(value).trim();
  if (trimmed.length > 2048) {
    return false;
  }

  if (trimmed.startsWith('/uploads/')) {
    return !trimmed.includes('..');
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};
