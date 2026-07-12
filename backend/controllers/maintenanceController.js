import mongoose from 'mongoose';
import MaintenanceLog from '../models/MaintenanceLog.js';
import Vehicle from '../models/Vehicle.js';
import Expense from '../models/Expense.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// @desc    Get all maintenance logs with filtering, sorting, pagination
// @route   GET /api/maintenance
// @access  Private
export const getMaintenanceLogs = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const queryObj = {};

  if (req.query.status) {
    queryObj.status = req.query.status;
  }
  if (req.query.vehicle) {
    queryObj.vehicle = req.query.vehicle;
  }
  if (req.query.maintenanceType) {
    queryObj.maintenanceType = req.query.maintenanceType;
  }

  // Sorting
  let sortObj = { createdAt: -1 };
  if (req.query.sortBy) {
    const parts = req.query.sortBy.split(':');
    sortObj = { [parts[0]]: parts[1] === 'desc' ? -1 : 1 };
  }

  const total = await MaintenanceLog.countDocuments(queryObj);
  const logs = await MaintenanceLog.find(queryObj)
    .populate('vehicle')
    .sort(sortObj)
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    message: 'Maintenance logs retrieved successfully',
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

// @desc    Schedule a maintenance log
// @route   POST /api/maintenance
// @access  Private (Fleet Manager)
export const scheduleMaintenance = asyncHandler(async (req, res) => {
  const { vehicle: vehicleId, maintenanceType, description, startDate, cost, serviceProvider, odometerAtService } = req.body;

  const vehicle = await Vehicle.findById(vehicleId);
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  if (vehicle.status === 'Retired') {
    res.status(400);
    throw new Error('Cannot schedule maintenance for a Retired vehicle.');
  }

  // Odometer defaults to vehicle's current odometer if not specified
  const finalOdometer = odometerAtService !== undefined ? odometerAtService : vehicle.odometer;

  const log = await MaintenanceLog.create({
    vehicle: vehicleId,
    maintenanceType,
    description,
    startDate,
    cost: cost || 0,
    serviceProvider,
    status: 'Scheduled',
    odometerAtService: finalOdometer,
  });

  res.status(201).json({
    success: true,
    message: 'Maintenance scheduled successfully.',
    data: log,
  });
});

// @desc    Start maintenance (In Progress) -> Vehicle becomes "In Shop"
// @route   PATCH /api/maintenance/:id/start
// @access  Private (Fleet Manager)
export const startMaintenance = asyncHandler(async (req, res) => {
  const log = await MaintenanceLog.findById(req.params.id);

  if (!log) {
    res.status(404);
    throw new Error('Maintenance log not found');
  }

  if (log.status !== 'Scheduled') {
    res.status(400);
    throw new Error(`Cannot start maintenance that is already: ${log.status}`);
  }

  const vehicle = await Vehicle.findById(log.vehicle);
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  if (vehicle.status === 'On Trip') {
    res.status(400);
    throw new Error('Vehicle is currently On Trip. Complete the trip before starting maintenance.');
  }

  if (vehicle.status === 'Retired') {
    res.status(400);
    throw new Error('Cannot perform maintenance on retired vehicle.');
  }

  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();

    log.status = 'In Progress';
    await log.save({ session });

    vehicle.status = 'In Shop';
    await vehicle.save({ session });

    await session.commitTransaction();
    session.endSession();
  } catch (error) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    if (error.message.includes('Transaction numbers are only allowed')) {
      log.status = 'In Progress';
      await log.save();

      vehicle.status = 'In Shop';
      await vehicle.save();
    } else {
      throw error;
    }
  }

  res.status(200).json({
    success: true,
    message: 'Maintenance started. Vehicle status updated to In Shop.',
    data: log,
  });
});

// @desc    Complete maintenance -> Vehicle becomes "Available"
// @route   PATCH /api/maintenance/:id/complete
// @access  Private (Fleet Manager)
export const completeMaintenance = asyncHandler(async (req, res) => {
  const { cost, odometerAtService } = req.body;

  const log = await MaintenanceLog.findById(req.params.id);

  if (!log) {
    res.status(404);
    throw new Error('Maintenance log not found');
  }

  if (log.status !== 'In Progress' && log.status !== 'Scheduled') {
    res.status(400);
    throw new Error(`Cannot complete maintenance that has status: ${log.status}`);
  }

  const vehicle = await Vehicle.findById(log.vehicle);
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  const finalCost = cost !== undefined ? cost : log.cost;
  const finalOdometer = odometerAtService !== undefined ? odometerAtService : log.odometerAtService;

  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();

    log.status = 'Completed';
    log.completionDate = new Date();
    log.cost = finalCost;
    log.odometerAtService = finalOdometer;
    await log.save({ session });

    // Vehicle transitions to Available, unless Retired
    if (vehicle.status !== 'Retired') {
      vehicle.status = 'Available';
      // Update vehicle odometer if service odometer is higher
      if (finalOdometer > vehicle.odometer) {
        vehicle.odometer = finalOdometer;
      }
      await vehicle.save({ session });
    }

    // Automatically create a Maintenance Expense
    if (finalCost > 0) {
      await Expense.create([{
        vehicle: vehicle._id,
        category: 'Maintenance',
        description: `Maintenance: ${log.maintenanceType} - ${log.description}`,
        amount: finalCost,
        date: new Date(),
        createdBy: req.user._id,
      }], { session });
    }

    await session.commitTransaction();
    session.endSession();
  } catch (error) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    if (error.message.includes('Transaction numbers are only allowed')) {
      log.status = 'Completed';
      log.completionDate = new Date();
      log.cost = finalCost;
      log.odometerAtService = finalOdometer;
      await log.save();

      if (vehicle.status !== 'Retired') {
        vehicle.status = 'Available';
        if (finalOdometer > vehicle.odometer) {
          vehicle.odometer = finalOdometer;
        }
        await vehicle.save();
      }

      if (finalCost > 0) {
        await Expense.create({
          vehicle: vehicle._id,
          category: 'Maintenance',
          description: `Maintenance: ${log.maintenanceType} - ${log.description}`,
          amount: finalCost,
          date: new Date(),
          createdBy: req.user._id,
        });
      }
    } else {
      throw error;
    }
  }

  res.status(200).json({
    success: true,
    message: 'Maintenance completed successfully. Vehicle status updated to Available.',
    data: log,
  });
});
