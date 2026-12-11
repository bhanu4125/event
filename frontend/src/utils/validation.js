const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email) => EMAIL_REGEX.test(String(email || '').trim());

export const isValidHttpUrl = (url) => {
  if (!url || !String(url).trim()) return true;
  try {
    const parsed = new URL(String(url).trim());
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
};

export const validatePasswordStrength = (password) => {
  const value = String(password || '');
  if (value.length < 6) return 'Password must be at least 6 characters';
  return '';
};

export const validateDateOrder = (startDate, endDate, label = 'End date') => {
  if (!startDate || !endDate) return '';
  if (new Date(startDate) > new Date(endDate)) {
    return `${label} cannot be earlier than start date`;
  }
  return '';
};

