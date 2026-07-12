import mongoose from 'mongoose';
import Expense from '../models/Expense.js';
import Vehicle from '../models/Vehicle.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// @desc    Get all expenses with filtering, sorting, pagination, and calculations summary
// @route   GET /api/expenses
// @access  Private
export const getExpenses = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const queryObj = {};

  if (req.query.category) {
    queryObj.category = req.query.category;
  }
  if (req.query.vehicle) {
    queryObj.vehicle = new mongoose.Types.ObjectId(req.query.vehicle);
  }
  if (req.query.startDate && req.query.endDate) {
    queryObj.date = {
      $gte: new Date(req.query.startDate),
      $lte: new Date(req.query.endDate),
    };
  }

  // Sorting
  let sortObj = { date: -1 };
  if (req.query.sortBy) {
    const parts = req.query.sortBy.split(':');
    sortObj = { [parts[0]]: parts[1] === 'desc' ? -1 : 1 };
  }

  // Calculate summaries (Total, Fuel, Maintenance, Other) based on current filter (optional, let's calculate global or filtered)
  // Let's compute both global and filtered summaries, or just filtered to keep it dynamic. Let's do dynamic based on filter!
  // Note: for aggregation, we need to apply the queryObj
  const summaryObj = { ...queryObj };
  
  const aggregateResult = await Expense.aggregate([
    { $match: summaryObj },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' },
        fuel: { $sum: { $cond: [{ $eq: ['$category', 'Fuel'] }, '$amount', 0] } },
        maintenance: { $sum: { $cond: [{ $in: ['$category', ['Maintenance', 'Repair']] }, '$amount', 0] } },
        other: {
          $sum: {
            $cond: [
              { $and: [{ $ne: ['$category', 'Fuel'] }, { $ne: ['$category', 'Maintenance'] }, { $ne: ['$category', 'Repair'] }] },
              '$amount',
              0,
            ],
          },
        },
      },
    },
  ]);

  const summary = aggregateResult[0] || { total: 0, fuel: 0, maintenance: 0, other: 0 };

  const total = await Expense.countDocuments(queryObj);
  const expenses = await Expense.find(queryObj)
    .populate('vehicle', 'registrationNumber vehicleName model type')
    .populate('trip', 'tripId source destination')
    .populate('createdBy', 'name email')
    .sort(sortObj)
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    message: 'Expenses retrieved successfully',
    data: {
      expenses,
      summary: {
        totalExpenses: summary.total || 0,
        fuelExpenses: summary.fuel || 0,
        maintenanceExpenses: summary.maintenance || 0,
        otherExpenses: summary.other || 0,
      },
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// @desc    Create manual expense
// @route   POST /api/expenses
// @access  Private (Financial Analyst)
export const createExpense = asyncHandler(async (req, res) => {
  const { vehicle: vehicleId, trip: tripId, category, description, amount, date } = req.body;

  const vehicle = await Vehicle.findById(vehicleId);
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  const expense = await Expense.create({
    vehicle: vehicleId,
    trip: tripId || null,
    category,
    description,
    amount,
    date: date || new Date(),
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Expense recorded successfully.',
    data: expense,
  });
});

// @desc    Update manual expense
// @route   PUT /api/expenses/:id
// @access  Private (Financial Analyst)
export const updateExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findById(req.params.id);

  if (!expense) {
    res.status(404);
    throw new Error('Expense not found');
  }

  const updatedExpense = await Expense.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Expense updated successfully.',
    data: updatedExpense,
  });
});

// @desc    Delete manual expense
// @route   DELETE /api/expenses/:id
// @access  Private (Financial Analyst)
export const deleteExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.findById(req.params.id);

  if (!expense) {
    res.status(404);
    throw new Error('Expense not found');
  }

  await Expense.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Expense deleted successfully.',
    data: { id: req.params.id },
  });
});
