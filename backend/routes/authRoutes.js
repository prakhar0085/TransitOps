import express from 'express';
import { loginUser, logoutUser, getUserProfile } from '../controllers/authController.js';
import { protectRoute } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.get('/me', protectRoute, getUserProfile);

export default router;
