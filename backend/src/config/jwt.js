let warnedMissingSecret = false;

/**
 * Returns the JWT signing secret from environment variables,
 * falling back to a development-only default with a warning in production.
 */
export const getJwtSecret = () => {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }

  if (process.env.NODE_ENV === 'production' && !warnedMissingSecret) {
    warnedMissingSecret = true;
    console.warn('SECURITY WARNING: JWT_SECRET is not set in production environment.');
  }

  return 'eventra_dev_only_jwt_secret_change_me';
};
