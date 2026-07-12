import express from 'express';
import { getFuelLogs, createFuelLog } from '../controllers/fuelController.js';
import { protectRoute, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectRoute); // Protect all routes

router
  .route('/')
  .get(getFuelLogs)
  .post(authorizeRoles('Financial Analyst'), createFuelLog);

export default router;
