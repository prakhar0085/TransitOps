import express from 'express';
import { getDashboardKPIs, getDashboardCharts } from '../controllers/dashboardController.js';
import { protectRoute } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectRoute); // Protect all routes

router.get('/kpis', getDashboardKPIs);
router.get('/charts', getDashboardCharts);

export default router;
