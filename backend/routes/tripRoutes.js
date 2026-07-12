import express from 'express';
import {
  getTrips,
  getTripById,
  createTrip,
  updateTrip,
  dispatchTrip,
  completeTrip,
  cancelTrip,
} from '../controllers/tripController.js';
import { protectRoute, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectRoute); // Protect all routes

router
  .route('/')
  .get(getTrips)
  .post(authorizeRoles('Dispatcher'), createTrip);

router
  .route('/:id')
  .get(getTripById)
  .put(authorizeRoles('Dispatcher'), updateTrip);

router.patch('/:id/dispatch', authorizeRoles('Dispatcher'), dispatchTrip);
router.patch('/:id/complete', authorizeRoles('Dispatcher'), completeTrip);
router.patch('/:id/cancel', authorizeRoles('Dispatcher'), cancelTrip);

export default router;
