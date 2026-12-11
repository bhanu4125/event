import jwt from 'jsonwebtoken';

const FALLBACK_SECRET = 'eventra_super_secret_jwt_key_2026_xyz';

export const getJwtSecret = () => process.env.JWT_SECRET || FALLBACK_SECRET;

export const signAuthToken = (userId, expiresIn = '30d') =>
  jwt.sign({ id: userId }, getJwtSecret(), { expiresIn });

export const verifyAuthToken = (token) => jwt.verify(token, getJwtSecret());

