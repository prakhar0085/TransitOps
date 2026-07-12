import Driver from '../models/Driver.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// @desc    Get all drivers with filters, search, sorting and pagination
// @route   GET /api/drivers
// @access  Private
export const getDrivers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  // Filter criteria
  const queryObj = {};

  // Search filter
  if (req.query.search) {
    queryObj.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { licenseNumber: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  // Exact matches
  if (req.query.status) {
    queryObj.status = req.query.status;
  }
  if (req.query.licenseCategory) {
    queryObj.licenseCategory = req.query.licenseCategory;
  }
  if (req.query.region) {
    queryObj.region = req.query.region;
  }

  // Sorting
  let sortObj = { createdAt: -1 }; // default
  if (req.query.sortBy) {
    const parts = req.query.sortBy.split(':');
    sortObj = { [parts[0]]: parts[1] === 'desc' ? -1 : 1 };
  }

  const total = await Driver.countDocuments(queryObj);
  const drivers = await Driver.find(queryObj)
    .sort(sortObj)
    .skip(skip)
    .limit(limit);

  res.status(200).json({
    success: true,
    message: 'Drivers retrieved successfully',
    data: {
      drivers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// @desc    Get single driver by ID
// @route   GET /api/drivers/:id
// @access  Private
export const getDriverById = asyncHandler(async (req, res) => {
  const driver = await Driver.findById(req.params.id);

  if (!driver) {
    res.status(404);
    throw new Error('Driver not found');
  }

  res.status(200).json({
    success: true,
    message: 'Driver details retrieved',
    data: driver,
  });
});

// @desc    Create new driver
// @route   POST /api/drivers
// @access  Private (Safety Officer)
export const createDriver = asyncHandler(async (req, res) => {
  const { name, licenseNumber, licenseCategory, licenseExpiryDate, contactNumber, safetyScore, status, region } = req.body;

  // Check if license number already exists
  const existingDriver = await Driver.findOne({ licenseNumber: licenseNumber.toUpperCase() });
  if (existingDriver) {
    res.status(400);
    throw new Error(`Driver with license number ${licenseNumber} already exists`);
  }

  const driver = await Driver.create({
    name,
    licenseNumber: licenseNumber.toUpperCase(),
    licenseCategory,
    licenseExpiryDate,
    contactNumber,
    safetyScore: safetyScore !== undefined ? safetyScore : 100,
    status: status || 'Available',
    region,
  });

  res.status(201).json({
    success: true,
    message: 'Driver registered successfully.',
    data: driver,
  });
});

// @desc    Update driver details
// @route   PUT /api/drivers/:id
// @access  Private (Safety Officer)
export const updateDriver = asyncHandler(async (req, res) => {
  const driver = await Driver.findById(req.params.id);

  if (!driver) {
    res.status(404);
    throw new Error('Driver not found');
  }

  // If changing license number, check uniqueness
  if (req.body.licenseNumber && req.body.licenseNumber.toUpperCase() !== driver.licenseNumber) {
    const existingDriver = await Driver.findOne({ licenseNumber: req.body.licenseNumber.toUpperCase() });
    if (existingDriver) {
      res.status(400);
      throw new Error(`Driver with license number ${req.body.licenseNumber} already exists`);
    }
    req.body.licenseNumber = req.body.licenseNumber.toUpperCase();
  }

  const updatedDriver = await Driver.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Driver updated successfully.',
    data: updatedDriver,
  });
});

// @desc    Delete driver
// @route   DELETE /api/drivers/:id
// @access  Private (Safety Officer)
export const deleteDriver = asyncHandler(async (req, res) => {
  const driver = await Driver.findById(req.params.id);

  if (!driver) {
    res.status(404);
    throw new Error('Driver not found');
  }

  // Prevent deleting driver if they are currently On Trip
  if (driver.status === 'On Trip') {
    res.status(400);
    throw new Error('Cannot delete a driver who is currently On Trip');
  }

  await Driver.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Driver deleted successfully.',
    data: { id: req.params.id },
  });
});
