import Vehicle from '../models/Vehicle.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// @desc    Get all vehicles with filtering, search, sorting and pagination
// @route   GET /api/vehicles
// @access  Private
export const getVehicles = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  // Filter criteria
  const queryObj = {};

  // Search filter
  if (req.query.search) {
    queryObj.$or = [
      { registrationNumber: { $regex: req.query.search, $options: 'i' } },
      { vehicleName: { $regex: req.query.search, $options: 'i' } },
      { model: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  // Exact matches
  if (req.query.status) {
    queryObj.status = req.query.status;
  }
  if (req.query.type) {
    queryObj.type = req.query.type;
  }
  if (req.query.region) {
    queryObj.region = req.query.region;
  }

  // Sorting
  let sortObj = { createdAt: -1 }; // default sort
  if (req.query.sortBy) {
    const parts = req.query.sortBy.split(':');
    sortObj = { [parts[0]]: parts[1] === 'desc' ? -1 : 1 };
  }

  const total = await Vehicle.countDocuments(queryObj);
  const vehicles = await Vehicle.find(queryObj)
    .sort(sortObj)
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    message: 'Vehicles retrieved successfully',
    data: {
      vehicles,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// @desc    Get single vehicle by ID
// @route   GET /api/vehicles/:id
// @access  Private
export const getVehicleById = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);

  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  res.status(200).json({
    success: true,
    message: 'Vehicle details retrieved',
    data: vehicle,
  });
});

// @desc    Register a new vehicle
// @route   POST /api/vehicles
// @access  Private (Fleet Manager)
export const createVehicle = asyncHandler(async (req, res) => {
  const { registrationNumber, vehicleName, model, type, maximumLoadCapacity, odometer, acquisitionCost, status, region, purchaseDate } = req.body;

  // Check if registration number already exists
  const existingVehicle = await Vehicle.findOne({ registrationNumber: registrationNumber.toUpperCase() });
  if (existingVehicle) {
    res.status(400);
    throw new Error(`Vehicle with registration number ${registrationNumber} already exists`);
  }

  const vehicle = await Vehicle.create({
    registrationNumber: registrationNumber.toUpperCase(),
    vehicleName,
    model,
    type,
    maximumLoadCapacity,
    odometer,
    acquisitionCost,
    status: status || 'Available',
    region,
    purchaseDate,
  });

  res.status(201).json({
    success: true,
    message: 'Vehicle registered successfully.',
    data: vehicle,
  });
});

// @desc    Update vehicle details
// @route   PUT /api/vehicles/:id
// @access  Private (Fleet Manager)
export const updateVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);

  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  // If changing registration number, check uniqueness
  if (req.body.registrationNumber && req.body.registrationNumber.toUpperCase() !== vehicle.registrationNumber) {
    const existingVehicle = await Vehicle.findOne({ registrationNumber: req.body.registrationNumber.toUpperCase() });
    if (existingVehicle) {
      res.status(400);
      throw new Error(`Vehicle with registration number ${req.body.registrationNumber} already exists`);
    }
    req.body.registrationNumber = req.body.registrationNumber.toUpperCase();
  }

  const updatedVehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Vehicle updated successfully.',
    data: updatedVehicle,
  });
});

// @desc    Delete vehicle
// @route   DELETE /api/vehicles/:id
// @access  Private (Fleet Manager)
export const deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);

  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  // Prevent deleting vehicle if it is On Trip
  if (vehicle.status === 'On Trip') {
    res.status(400);
    throw new Error('Cannot delete a vehicle that is currently On Trip');
  }

  await Vehicle.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Vehicle deleted successfully.',
    data: { id: req.params.id },
  });
});
