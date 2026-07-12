import express from 'express';
import {
  getVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from '../controllers/vehicleController.js';
import { protectRoute, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectRoute); // Protect all routes in this file

router
  .route('/')
  .get(getVehicles)
  .post(authorizeRoles('Fleet Manager', 'Dispatcher'), createVehicle);

router
  .route('/:id')
  .get(getVehicleById)
  .put(authorizeRoles('Fleet Manager', 'Dispatcher'), updateVehicle)
  .delete(authorizeRoles('Fleet Manager', 'Dispatcher'), deleteVehicle);

export default router;
