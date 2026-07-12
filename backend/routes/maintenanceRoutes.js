import express from 'express';
import {
  getMaintenanceLogs,
  scheduleMaintenance,
  startMaintenance,
  completeMaintenance,
} from '../controllers/maintenanceController.js';
import { protectRoute, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectRoute); // Protect all routes

router
  .route('/')
  .get(getMaintenanceLogs)
  .post(authorizeRoles('Fleet Manager'), scheduleMaintenance);

router.patch('/:id/start', authorizeRoles('Fleet Manager'), startMaintenance);
router.patch('/:id/complete', authorizeRoles('Fleet Manager'), completeMaintenance);

export default router;
