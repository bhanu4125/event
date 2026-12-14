export const formatApiError = (error, fallback = 'Something went wrong') => {
  if (!error) return fallback;
  const status = error.status || error.response?.status;

  if (status === 401) {
    return error.message || 'Your session has expired. Please sign in again.';
  }
  if (status === 403) {
    return error.message || 'You do not have permission to perform this action.';
  }
  if (status === 429) {
    return 'Too many requests. Please wait a moment and try again.';
  }
  if (status >= 500) {
    return 'Server error occurred. Please try again shortly.';
  }

  return error.message || fallback;
};

export const isAuthError = (error) => {
  const status = error?.status || error?.response?.status;
  return status === 401 || status === 403;
};

export const isRateLimitError = (error) =>
  (error?.status || error?.response?.status) === 429;
