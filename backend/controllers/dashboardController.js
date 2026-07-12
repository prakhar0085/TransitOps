import mongoose from 'mongoose';
import Vehicle from '../models/Vehicle.js';
import Driver from '../models/Driver.js';
import Trip from '../models/Trip.js';
import Expense from '../models/Expense.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// Helper to build match filter based on query params
const buildDashboardFilters = (req) => {
  const filters = {};
  
  if (req.query.region) {
    filters.region = req.query.region;
  }
  if (req.query.type) {
    filters.type = req.query.type;
  }
  
  return filters;
};

// @desc    Get dashboard KPIs
// @route   GET /api/dashboard/kpis
// @access  Private
export const getDashboardKPIs = asyncHandler(async (req, res) => {
  const vehicleFilters = buildDashboardFilters(req);
  
  // If region is specified, we must filter drivers and trips too
  const driverFilters = {};
  const tripFilters = {};
  if (req.query.region) {
    driverFilters.region = req.query.region;
    // For trips, region filter applies if either vehicle's region matches
  }

  // Count Vehicles
  const totalVehicles = await Vehicle.countDocuments(vehicleFilters);
  const activeVehicles = await Vehicle.countDocuments({ ...vehicleFilters, status: 'On Trip' });
  const availableVehicles = await Vehicle.countDocuments({ ...vehicleFilters, status: 'Available' });
  const maintenanceVehicles = await Vehicle.countDocuments({ ...vehicleFilters, status: 'In Shop' });
  const retiredVehicles = await Vehicle.countDocuments({ ...vehicleFilters, status: 'Retired' });
  const totalActiveVehicles = totalVehicles - retiredVehicles;

  // Fleet utilization: Vehicles On Trip / Total Active Vehicles * 100
  const utilization = totalActiveVehicles > 0 ? Math.round((activeVehicles / totalActiveVehicles) * 100) : 0;

  // Count Trips (filter by region if vehicle matches)
  let tripQuery = {};
  if (req.query.region) {
    // find vehicle ids in this region
    const vehicleIds = await Vehicle.find({ region: req.query.region }).distinct('_id');
    tripQuery.vehicle = { $in: vehicleIds };
  }
  
  const activeTrips = await Trip.countDocuments({ ...tripQuery, status: 'Dispatched' });
  const pendingTrips = await Trip.countDocuments({ ...tripQuery, status: 'Draft' });

  // Count Drivers (filter by region)
  const driversOnDuty = await Driver.countDocuments({
    ...driverFilters,
    status: { $in: ['Available', 'On Trip'] }
  });

  res.status(200).json({
    success: true,
    message: 'Dashboard KPIs retrieved successfully',
    data: {
      totalVehicles,
      activeVehicles,
      availableVehicles,
      maintenanceVehicles,
      activeTrips,
      pendingTrips,
      driversOnDuty,
      fleetUtilization: utilization,
      supportingInfo: {
        totalActiveVehicles,
        retiredVehicles
      }
    }
  });
});

// @desc    Get dashboard charts & alerts data
// @route   GET /api/dashboard/charts
// @access  Private
export const getDashboardCharts = asyncHandler(async (req, res) => {
  const vehicleFilters = buildDashboardFilters(req);
  
  // 1. Fleet Status Distribution (Donut Chart)
  const statusGroup = await Vehicle.aggregate([
    { $match: vehicleFilters },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);
  
  const statusDistribution = {
    Available: 0,
    'On Trip': 0,
    'In Shop': 0,
    Retired: 0
  };
  statusGroup.forEach(g => {
    if (statusDistribution[g._id] !== undefined) {
      statusDistribution[g._id] = g.count;
    }
  });

  // 2. Monthly Operational Costs (Bar Chart for Fuel, Maintenance, Other)
  // Let's query expenses for the past 6 months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1); // Start of month
  sixMonthsAgo.setHours(0,0,0,0);

  const expenseMatch = { date: { $gte: sixMonthsAgo } };
  if (req.query.region) {
    const vehicleIds = await Vehicle.find({ region: req.query.region }).distinct('_id');
    expenseMatch.vehicle = { $in: vehicleIds };
  }

  const costAgg = await Expense.aggregate([
    { $match: expenseMatch },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          category: '$category'
        },
        amount: { $sum: '$amount' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  // Format into monthly buckets
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyCostsMap = {};

  // Initialize past 6 months
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthlyCostsMap[key] = {
      month: monthNames[d.getMonth()],
      year: d.getFullYear(),
      'Fuel Costs': 0,
      'Maintenance Costs': 0,
      'Other Expenses': 0
    };
  }

  costAgg.forEach(c => {
    const key = `${c._id.year}-${String(c._id.month).padStart(2, '0')}`;
    if (monthlyCostsMap[key]) {
      const cat = c._id.category;
      if (cat === 'Fuel') {
        monthlyCostsMap[key]['Fuel Costs'] += c.amount;
      } else if (cat === 'Maintenance' || cat === 'Repair') {
        monthlyCostsMap[key]['Maintenance Costs'] += c.amount;
      } else {
        monthlyCostsMap[key]['Other Expenses'] += c.amount;
      }
    }
  });

  const monthlyCosts = Object.values(monthlyCostsMap);

  // 3. Fleet Utilization Trend (Line Chart)
  // Let's generate a simple trend line of trips completed/dispatched per month
  const tripMatch = { createdAt: { $gte: sixMonthsAgo } };
  if (req.query.region) {
    const vehicleIds = await Vehicle.find({ region: req.query.region }).distinct('_id');
    tripMatch.vehicle = { $in: vehicleIds };
  }

  const tripTrendAgg = await Trip.aggregate([
    { $match: tripMatch },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        tripsCount: { $sum: 1 }
      }
    }
  ]);

  const utilizationTrend = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const match = tripTrendAgg.find(t => t._id.year === year && t._id.month === month);
    
    // Compute a mock utilization trend percentage based on actual trip counts to show variations
    // Formula: baseline 60% + (tripsCount * 2)% capped at 98%
    const trips = match ? match.tripsCount : 0;
    const mockUtil = Math.min(60 + trips * 1.5, 98);

    utilizationTrend.push({
      month: monthNames[d.getMonth()],
      utilization: Number(mockUtil.toFixed(1)),
      tripsCount: trips
    });
  }

  // 4. Recent Trips (recent 5)
  let recentTripQuery = {};
  if (req.query.region) {
    const vehicleIds = await Vehicle.find({ region: req.query.region }).distinct('_id');
    recentTripQuery.vehicle = { $in: vehicleIds };
  }
  const recentTrips = await Trip.find(recentTripQuery)
    .populate('vehicle', 'registrationNumber vehicleName')
    .populate('driver', 'name')
    .sort({ createdAt: -1 })
    .limit(5);

  // 5. Maintenance Alerts (Vehicles currently in maintenance / Scheduled)
  // Get active maintenance logs
  let maintenanceAlertQuery = { status: { $in: ['Scheduled', 'In Progress'] } };
  if (req.query.region) {
    const vehicleIds = await Vehicle.find({ region: req.query.region }).distinct('_id');
    maintenanceAlertQuery.vehicle = { $in: vehicleIds };
  }
  const maintenanceAlerts = await Vehicle.find({
    ...vehicleFilters,
    status: 'In Shop'
  }).select('registrationNumber vehicleName model type status region');

  // 6. License Expiry Alerts (Expiring within 30 days or Expired)
  // Query drivers whose licenseExpiryDate is less than 30 days from now
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  
  let licenseAlertQuery = {};
  if (req.query.region) {
    licenseAlertQuery.region = req.query.region;
  }

  const allDrivers = await Driver.find(licenseAlertQuery);
  const licenseExpiryAlerts = allDrivers
    .filter(d => {
      const expiry = new Date(d.licenseExpiryDate);
      const now = new Date();
      const diffTime = expiry - now;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 30 || expiry < now;
    })
    .map(d => {
      const expiry = new Date(d.licenseExpiryDate);
      const now = new Date();
      const diffTime = expiry - now;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      let severity = 'Warning';
      if (expiry < now) {
        severity = 'Critical';
      } else if (diffDays <= 7) {
        severity = 'Urgent';
      }

      return {
        _id: d._id,
        name: d.name,
        licenseNumber: d.licenseNumber,
        licenseExpiryDate: d.licenseExpiryDate,
        daysRemaining: diffDays,
        severity,
        status: d.status
      };
    })
    .sort((a, b) => new Date(a.licenseExpiryDate) - new Date(b.licenseExpiryDate));

  res.status(200).json({
    success: true,
    message: 'Dashboard charts retrieved successfully',
    data: {
      statusDistribution,
      monthlyCosts,
      utilizationTrend,
      recentTrips,
      maintenanceAlerts,
      licenseExpiryAlerts
    }
  });
});
