export const validateEmailFormat = (email) => {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

export const validatePasswordStrength = (password) => {
  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'Password is required' };
  }
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters' };
  }
  return { valid: true, message: '' };
};

export const validateEventCapacityInputs = ({ maxCapacity, waitlistEnabled, waitlistCapacity }) => {
  if (maxCapacity !== '' && maxCapacity !== null && maxCapacity !== undefined) {
    const cap = Number(maxCapacity);
    if (!Number.isInteger(cap) || cap < 1) {
      return 'Max capacity must be a positive whole number';
    }
  }

  if (waitlistEnabled && waitlistCapacity !== '' && waitlistCapacity !== null && waitlistCapacity !== undefined) {
    const wCap = Number(waitlistCapacity);
    if (!Number.isInteger(wCap) || wCap < 1) {
      return 'Waitlist capacity must be a positive whole number';
    }
  }

  return null;
};

export const validateTeamSizeRange = (minSize, maxSize) => {
  const min = Number(minSize);
  const max = Number(maxSize);
  if (!Number.isInteger(min) || min < 1) {
    return 'Minimum team size must be at least 1';
  }
  if (!Number.isInteger(max) || max < min) {
    return 'Maximum team size must be greater than or equal to minimum team size';
  }
  return null;
};
