import express from 'express';
import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from '../controllers/expenseController.js';
import { protectRoute, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectRoute); // Protect all routes

router
  .route('/')
  .get(getExpenses)
  .post(authorizeRoles('Financial Analyst'), createExpense);

router
  .route('/:id')
  .put(authorizeRoles('Financial Analyst'), updateExpense)
  .delete(authorizeRoles('Financial Analyst'), deleteExpense);

export default router;
