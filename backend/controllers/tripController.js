import mongoose from 'mongoose';
import Trip from '../models/Trip.js';
import Vehicle from '../models/Vehicle.js';
import Driver from '../models/Driver.js';
import FuelLog from '../models/FuelLog.js';
import Expense from '../models/Expense.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// Helper to generate sequential trip ID (e.g. TRIP-1001)
const generateTripId = async () => {
  const lastTrip = await Trip.findOne({}, {}, { sort: { createdAt: -1 } });
  let nextNumber = 1001;
  if (lastTrip && lastTrip.tripId) {
    const match = lastTrip.tripId.match(/TRIP-(\d+)/);
    if (match) {
      nextNumber = parseInt(match[1]) + 1;
    }
  }
  return `TRIP-${nextNumber}`;
};

// @desc    Get all trips with search, sorting, filtering and pagination
// @route   GET /api/trips
// @access  Private
export const getTrips = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const queryObj = {};

  // Search filter (Source/Destination or Trip ID)
  if (req.query.search) {
    queryObj.$or = [
      { tripId: { $regex: req.query.search, $options: 'i' } },
      { source: { $regex: req.query.search, $options: 'i' } },
      { destination: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  // Status filter
  if (req.query.status) {
    queryObj.status = req.query.status;
  }

  // Sorting
  let sortObj = { createdAt: -1 };
  if (req.query.sortBy) {
    const parts = req.query.sortBy.split(':');
    sortObj = { [parts[0]]: parts[1] === 'desc' ? -1 : 1 };
  }

  const total = await Trip.countDocuments(queryObj);
  const trips = await Trip.find(queryObj)
    .populate('vehicle')
    .populate('driver')
    .populate('createdBy', 'name email role')
    .sort(sortObj)
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    message: 'Trips retrieved successfully',
    data: {
      trips,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// @desc    Get single trip by ID
// @route   GET /api/trips/:id
// @access  Private
export const getTripById = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(req.params.id)
    .populate('vehicle')
    .populate('driver')
    .populate('createdBy', 'name email role');

  if (!trip) {
    res.status(404);
    throw new Error('Trip not found');
  }

  res.status(200).json({
    success: true,
    message: 'Trip details retrieved',
    data: trip,
  });
});

// @desc    Create a new trip
// @route   POST /api/trips
// @access  Private (Dispatcher)
export const createTrip = asyncHandler(async (req, res) => {
  const { source, destination, vehicle: vehicleId, driver: driverId, cargoWeight, plannedDistance, revenue, status } = req.body;

  const vehicle = await Vehicle.findById(vehicleId);
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  const driver = await Driver.findById(driverId);
  if (!driver) {
    res.status(404);
    throw new Error('Driver not found');
  }

  // Rule 7: Cargo weight cannot exceed vehicle capacity
  if (cargoWeight > vehicle.maximumLoadCapacity) {
    res.status(400);
    throw new Error(`Cargo weight exceeds vehicle maximum load capacity of ${vehicle.maximumLoadCapacity} kg.`);
  }

  // Generated human readable Trip ID
  const tripId = await generateTripId();

  // Starting odometer comes from vehicle's current odometer
  const startingOdometer = vehicle.odometer;

  const trip = await Trip.create({
    tripId,
    source,
    destination,
    vehicle: vehicleId,
    driver: driverId,
    cargoWeight,
    plannedDistance,
    revenue,
    status: 'Draft', // Create as Draft first, dispatch is a separate action
    startingOdometer,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: `Trip ${tripId} created as Draft.`,
    data: trip,
  });
});

// @desc    Update a trip (Draft status only)
// @route   PUT /api/trips/:id
// @access  Private (Dispatcher)
export const updateTrip = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(req.params.id);

  if (!trip) {
    res.status(404);
    throw new Error('Trip not found');
  }

  if (trip.status !== 'Draft') {
    res.status(400);
    throw new Error('Only trips in Draft status can be edited.');
  }

  const { source, destination, vehicle: vehicleId, driver: driverId, cargoWeight, plannedDistance, revenue } = req.body;

  if (vehicleId) {
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      res.status(404);
      throw new Error('Vehicle not found');
    }
    
    // Validate cargo weight
    const finalCargoWeight = cargoWeight || trip.cargoWeight;
    if (finalCargoWeight > vehicle.maximumLoadCapacity) {
      res.status(400);
      throw new Error(`Cargo weight exceeds vehicle maximum load capacity of ${vehicle.maximumLoadCapacity} kg.`);
    }
    trip.startingOdometer = vehicle.odometer;
  }

  const updatedTrip = await Trip.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Trip details updated successfully.',
    data: updatedTrip,
  });
});

// @desc    Dispatch a trip
// @route   PATCH /api/trips/:id/dispatch
// @access  Private (Dispatcher)
export const dispatchTrip = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(req.params.id);

  if (!trip) {
    res.status(404);
    throw new Error('Trip not found');
  }

  if (trip.status !== 'Draft') {
    res.status(400);
    throw new Error(`Cannot dispatch a trip with status: ${trip.status}`);
  }

  const vehicle = await Vehicle.findById(trip.vehicle);
  const driver = await Driver.findById(trip.driver);

  // Business Rule Validations
  // Rule 1: Retired vehicles cannot be assigned
  if (vehicle.status === 'Retired') {
    res.status(400);
    throw new Error('Retired vehicles cannot be assigned to trips.');
  }
  // Rule 2: Vehicles in shop cannot be assigned
  if (vehicle.status === 'In Shop') {
    res.status(400);
    throw new Error('Vehicles currently In Shop cannot be assigned to trips.');
  }
  // Rule 3: Vehicles on trip cannot be assigned
  if (vehicle.status === 'On Trip') {
    res.status(400);
    throw new Error('Vehicles currently On Trip cannot be assigned to another trip.');
  }
  // Rule 4: Expired licenses
  if (new Date(driver.licenseExpiryDate) < new Date()) {
    res.status(400);
    throw new Error('Drivers with expired licenses cannot be assigned.');
  }
  // Rule 5: Suspended drivers
  if (driver.status === 'Suspended') {
    res.status(400);
    throw new Error('Suspended drivers cannot be assigned.');
  }
  // Rule 6: Drivers on trip
  if (driver.status === 'On Trip') {
    res.status(400);
    throw new Error('Drivers currently On Trip cannot be assigned again.');
  }
  // Rule 7: Cargo weight vs Capacity (re-verification)
  if (trip.cargoWeight > vehicle.maximumLoadCapacity) {
    res.status(400);
    throw new Error('Cargo weight exceeds vehicle maximum load capacity.');
  }

  // Execute update using transactions where possible, fallback if standalone local MongoDB
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();

    trip.status = 'Dispatched';
    trip.dispatchDate = new Date();
    await trip.save({ session });

    // Update vehicle and driver status to On Trip
    vehicle.status = 'On Trip';
    await vehicle.save({ session });

    driver.status = 'On Trip';
    await driver.save({ session });

    await session.commitTransaction();
    session.endSession();
  } catch (error) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    // Fallback: If transaction is not supported, do updates sequentially
    if (error.message.includes('Transaction numbers are only allowed')) {
      trip.status = 'Dispatched';
      trip.dispatchDate = new Date();
      await trip.save();

      vehicle.status = 'On Trip';
      await vehicle.save();

      driver.status = 'On Trip';
      await driver.save();
    } else {
      throw error;
    }
  }

  res.status(200).json({
    success: true,
    message: 'Trip dispatched successfully. Vehicle and driver are now marked On Trip.',
    data: trip,
  });
});

// @desc    Complete a trip
// @route   PATCH /api/trips/:id/complete
// @access  Private (Dispatcher)
export const completeTrip = asyncHandler(async (req, res) => {
  const { finalOdometer, fuelConsumed, fuelCost } = req.body;

  if (finalOdometer === undefined || fuelConsumed === undefined || fuelCost === undefined) {
    res.status(400);
    throw new Error('Please provide final odometer reading, fuel consumed, and fuel cost.');
  }

  const trip = await Trip.findById(req.params.id);
  if (!trip) {
    res.status(404);
    throw new Error('Trip not found');
  }

  if (trip.status !== 'Dispatched') {
    res.status(400);
    throw new Error(`Cannot complete a trip that is currently: ${trip.status}`);
  }

  if (finalOdometer < trip.startingOdometer) {
    res.status(400);
    throw new Error(`Final odometer (${finalOdometer}) cannot be less than starting odometer (${trip.startingOdometer}).`);
  }

  const actualDistance = finalOdometer - trip.startingOdometer;
  const vehicle = await Vehicle.findById(trip.vehicle);
  const driver = await Driver.findById(trip.driver);

  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();

    // Complete trip fields
    trip.status = 'Completed';
    trip.completionDate = new Date();
    trip.finalOdometer = finalOdometer;
    trip.fuelConsumed = fuelConsumed;
    trip.actualDistance = actualDistance;
    await trip.save({ session });

    // Update vehicle odometer and status to Available
    vehicle.odometer = finalOdometer;
    vehicle.status = 'Available';
    await vehicle.save({ session });

    // Update driver status to Available
    driver.status = 'Available';
    await driver.save({ session });

    // Automatically create a fuel log and fuel expense
    if (fuelConsumed > 0) {
      await FuelLog.create([{
        vehicle: vehicle._id,
        trip: trip._id,
        liters: fuelConsumed,
        cost: fuelCost,
        fuelPricePerLiter: fuelCost / fuelConsumed,
        date: new Date(),
        odometer: finalOdometer,
        createdBy: req.user._id,
      }], { session });

      await Expense.create([{
        vehicle: vehicle._id,
        trip: trip._id,
        category: 'Fuel',
        description: `Fuel Expense for Completed Trip ${trip.tripId} (${trip.source} to ${trip.destination})`,
        amount: fuelCost,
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
    // Fallback: If transaction is not supported, update sequentially
    if (error.message.includes('Transaction numbers are only allowed')) {
      trip.status = 'Completed';
      trip.completionDate = new Date();
      trip.finalOdometer = finalOdometer;
      trip.fuelConsumed = fuelConsumed;
      trip.actualDistance = actualDistance;
      await trip.save();

      vehicle.odometer = finalOdometer;
      vehicle.status = 'Available';
      await vehicle.save();

      driver.status = 'Available';
      await driver.save();

      if (fuelConsumed > 0) {
        await FuelLog.create({
          vehicle: vehicle._id,
          trip: trip._id,
          liters: fuelConsumed,
          cost: fuelCost,
          fuelPricePerLiter: fuelCost / fuelConsumed,
          date: new Date(),
          odometer: finalOdometer,
          createdBy: req.user._id,
        });

        await Expense.create({
          vehicle: vehicle._id,
          trip: trip._id,
          category: 'Fuel',
          description: `Fuel Expense for Completed Trip ${trip.tripId} (${trip.source} to ${trip.destination})`,
          amount: fuelCost,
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
    message: 'Trip completed successfully. Vehicle and driver are now Available.',
    data: trip,
  });
});

// @desc    Cancel a trip
// @route   PATCH /api/trips/:id/cancel
// @access  Private (Dispatcher)
export const cancelTrip = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(req.params.id);

  if (!trip) {
    res.status(404);
    throw new Error('Trip not found');
  }

  if (trip.status === 'Completed' || trip.status === 'Cancelled') {
    res.status(400);
    throw new Error(`Cannot cancel a trip that is already ${trip.status}.`);
  }

  const previousStatus = trip.status;
  const vehicle = await Vehicle.findById(trip.vehicle);
  const driver = await Driver.findById(trip.driver);

  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();

    trip.status = 'Cancelled';
    await trip.save({ session });

    // If trip was Dispatched, release the vehicle and driver back to Available
    if (previousStatus === 'Dispatched') {
      if (vehicle && vehicle.status === 'On Trip') {
        vehicle.status = 'Available';
        await vehicle.save({ session });
      }
      if (driver && driver.status === 'On Trip') {
        driver.status = 'Available';
        await driver.save({ session });
      }
    }

    await session.commitTransaction();
    session.endSession();
  } catch (error) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    // Fallback: If transaction is not supported, update sequentially
    if (error.message.includes('Transaction numbers are only allowed')) {
      trip.status = 'Cancelled';
      await trip.save();

      if (previousStatus === 'Dispatched') {
        if (vehicle && vehicle.status === 'On Trip') {
          vehicle.status = 'Available';
          await vehicle.save();
        }
        if (driver && driver.status === 'On Trip') {
          driver.status = 'Available';
          await driver.save();
        }
      }
    } else {
      throw error;
    }
  }

  res.status(200).json({
    success: true,
    message: 'Trip cancelled successfully. Assigned vehicle and driver are now Available.',
    data: trip,
  });
});
