import express from 'express';
import { register, login, getMe, demoLogin, getMyInterests, updateMyInterests, searchStudents, changePassword } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();
const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 30 });

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/demo-login', demoLogin);
router.get('/me', protect, getMe);
router.patch('/password', protect, changePassword);
router.get('/interests', protect, getMyInterests);
router.put('/interests', protect, updateMyInterests);
router.get('/students/search', protect, searchStudents);

export default router;
