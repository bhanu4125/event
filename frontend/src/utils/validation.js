const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRequired = (value, label = 'This field') => {
  if (value === undefined || value === null || String(value).trim() === '') {
    return `${label} is required`;
  }
  return '';
};

export const validateEmail = (value) => {
  const requiredError = validateRequired(value, 'Email address');
  if (requiredError) return requiredError;
  if (!EMAIL_REGEX.test(String(value).trim())) {
    return 'Please enter a valid email address';
  }
  return '';
};

export const validatePassword = (value, minLength = 6) => {
  const requiredError = validateRequired(value, 'Password');
  if (requiredError) return requiredError;
  if (String(value).length < minLength) {
    return `Password must be at least ${minLength} characters`;
  }
  return '';
};

export const validateUrl = (value, { required = false } = {}) => {
  if (!value || !String(value).trim()) {
    return required ? 'URL is required' : '';
  }
  const trimmed = String(value).trim();
  if (trimmed.startsWith('/uploads/') && !trimmed.includes('..')) {
    return '';
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return '';
    }
    return 'URL must start with http:// or https://';
  } catch {
    return 'Please enter a valid URL';
  }
};

/**
 * Runs a map of field -> validator() and returns { isValid, errors }.
 */
export const validateFields = (validators) => {
  const errors = {};
  Object.entries(validators).forEach(([field, fn]) => {
    const message = fn();
    if (message) {
      errors[field] = message;
    }
  });
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
