export const validateEnv = (env = process.env) => {
  const warnings = [];
  const errors = [];

  if (env.NODE_ENV === 'production') {
    if (!env.JWT_SECRET) {
      errors.push('JWT_SECRET is required in production');
    }
    if (!env.MONGODB_URI && !env.MONGO_URI) {
      errors.push('MONGODB_URI is required in production');
    }
  } else {
    if (!env.JWT_SECRET) {
      warnings.push('JWT_SECRET is not set; using ephemeral development secret');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
};

