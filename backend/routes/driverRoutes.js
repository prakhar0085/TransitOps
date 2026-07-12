import express from 'express';
import {
  getDrivers,
  getDriverById,
  createDriver,
  updateDriver,
  deleteDriver,
} from '../controllers/driverController.js';
import { protectRoute, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectRoute); // Protect all routes

router
  .route('/')
  .get(getDrivers)
  .post(authorizeRoles('Safety Officer', 'Dispatcher'), createDriver);

router
  .route('/:id')
  .get(getDriverById)
  .put(authorizeRoles('Safety Officer', 'Dispatcher'), updateDriver)
  .delete(authorizeRoles('Safety Officer', 'Dispatcher'), deleteDriver);

export default router;
