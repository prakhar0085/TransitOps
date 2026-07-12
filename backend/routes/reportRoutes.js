import express from 'express';
import { getReportsAnalytics } from '../controllers/reportController.js';
import { protectRoute } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectRoute); // Protect all routes

router.get('/analytics', getReportsAnalytics);
router.get('/export/csv', getReportsAnalytics); // Let the client handle formatting for download

export default router;
