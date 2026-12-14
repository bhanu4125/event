import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

let devEphemeralSecret = null;

export const getJwtSecret = () => {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production');
  }
  if (!devEphemeralSecret) {
    devEphemeralSecret = crypto.randomBytes(32).toString('hex');
  }
  return devEphemeralSecret;
};

export const signAuthToken = (userId, expiresIn = '30d') =>
  jwt.sign({ id: userId }, getJwtSecret(), { expiresIn });

export const verifyAuthToken = (token) => jwt.verify(token, getJwtSecret());
