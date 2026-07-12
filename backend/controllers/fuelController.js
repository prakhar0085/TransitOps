import FuelLog from '../models/FuelLog.js';
import Vehicle from '../models/Vehicle.js';
import Expense from '../models/Expense.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// @desc    Get all fuel logs with filters and search
// @route   GET /api/fuel
// @access  Private
export const getFuelLogs = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const queryObj = {};

  if (req.query.vehicle) {
    queryObj.vehicle = req.query.vehicle;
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

  const total = await FuelLog.countDocuments(queryObj);
  const logs = await FuelLog.find(queryObj)
    .populate('vehicle')
    .populate('trip', 'tripId source destination')
    .populate('createdBy', 'name email')
    .sort(sortObj)
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    message: 'Fuel logs retrieved successfully',
    data: {
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// @desc    Create manual fuel log
// @route   POST /api/fuel
// @access  Private (Financial Analyst)
export const createFuelLog = asyncHandler(async (req, res) => {
  const { vehicle: vehicleId, trip: tripId, liters, cost, date, odometer } = req.body;

  const vehicle = await Vehicle.findById(vehicleId);
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  // Auto calculated fuelPricePerLiter in model pre-save hook
  const fuelLog = await FuelLog.create({
    vehicle: vehicleId,
    trip: tripId || null,
    liters,
    cost,
    fuelPricePerLiter: cost / liters, // default will be computed in pre-save anyway
    date: date || new Date(),
    odometer,
    createdBy: req.user._id,
  });

  // Automatically create a corresponding Fuel Expense
  await Expense.create({
    vehicle: vehicleId,
    trip: tripId || null,
    category: 'Fuel',
    description: `Manual Fuel Entry: ${liters}L filled. Odometer: ${odometer}`,
    amount: cost,
    date: date || new Date(),
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Fuel log and corresponding expense recorded successfully.',
    data: fuelLog,
  });
});
