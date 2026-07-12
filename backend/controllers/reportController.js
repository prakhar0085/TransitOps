import Vehicle from '../models/Vehicle.js';
import Trip from '../models/Trip.js';
import Expense from '../models/Expense.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// @desc    Get reports and analytics data
// @route   GET /api/reports/analytics
// @access  Private
export const getReportsAnalytics = asyncHandler(async (req, res) => {
  // Query all active vehicles (non-retired)
  const vehicles = await Vehicle.find({ status: { $ne: 'Retired' } });

  const vehicleReportData = await Promise.all(
    vehicles.map(async (v) => {
      // Completed trips for this vehicle
      const completedTrips = await Trip.find({ vehicle: v._id, status: 'Completed' });
      const totalRevenue = completedTrips.reduce((acc, t) => acc + t.revenue, 0);
      const totalDistance = completedTrips.reduce((acc, t) => acc + (t.actualDistance || 0), 0);
      const totalFuelConsumed = completedTrips.reduce((acc, t) => acc + (t.fuelConsumed || 0), 0);

      // Expenses for this vehicle
      const expenses = await Expense.find({ vehicle: v._id });
      const fuelCost = expenses.filter(e => e.category === 'Fuel').reduce((acc, e) => acc + e.amount, 0);
      const maintenanceCost = expenses.filter(e => e.category === 'Maintenance' || e.category === 'Repair').reduce((acc, e) => acc + e.amount, 0);
      const otherCost = expenses.filter(e => e.category !== 'Fuel' && e.category !== 'Maintenance' && e.category !== 'Repair').reduce((acc, e) => acc + e.amount, 0);

      const operationalCost = fuelCost + maintenanceCost + otherCost;

      // ROI Formula: (Revenue - (Maintenance Cost + Fuel Cost)) / Acquisition Cost * 100
      const netEarnings = totalRevenue - (maintenanceCost + fuelCost);
      const roi = v.acquisitionCost > 0 ? (netEarnings / v.acquisitionCost) * 100 : 0;

      // Fuel Efficiency: Distance / Fuel Consumed
      const fuelEfficiency = totalFuelConsumed > 0 ? (totalDistance / totalFuelConsumed) : 0;

      return {
        _id: v._id,
        registrationNumber: v.registrationNumber,
        vehicleName: v.vehicleName,
        type: v.type,
        acquisitionCost: v.acquisitionCost,
        totalRevenue,
        fuelCost,
        maintenanceCost,
        otherCost,
        operationalCost,
        roi: Number(roi.toFixed(2)),
        fuelEfficiency: Number(fuelEfficiency.toFixed(2)),
        totalDistance,
        totalFuelConsumed,
      };
    })
  );

  // Overall calculations
  const totalOperationalCost = vehicleReportData.reduce((acc, r) => acc + r.operationalCost, 0);
  const totalFuelCost = vehicleReportData.reduce((acc, r) => acc + r.fuelCost, 0);
  const totalMaintenanceCost = vehicleReportData.reduce((acc, r) => acc + r.maintenanceCost, 0);

  const vehiclesWithFuelData = vehicleReportData.filter((r) => r.totalFuelConsumed > 0);
  const avgFuelEfficiency =
    vehiclesWithFuelData.length > 0
      ? vehiclesWithFuelData.reduce((acc, r) => acc + r.fuelEfficiency, 0) / vehiclesWithFuelData.length
      : 0;

  const avgROI =
    vehicleReportData.length > 0
      ? vehicleReportData.reduce((acc, r) => acc + r.roi, 0) / vehicleReportData.length
      : 0;

  // Fleet utilization percentage
  const totalActiveCount = vehicles.length;
  const vehiclesOnTripCount = await Vehicle.countDocuments({ status: 'On Trip' });
  const fleetUtilization = totalActiveCount > 0 ? (vehiclesOnTripCount / totalActiveCount) * 100 : 0;

  // Monthly expense distributions (for line chart and donut chart representation)
  // Let's aggregate total expenses by category
  const expensesGroup = await Expense.aggregate([
    {
      $group: {
        _id: '$category',
        amount: { $sum: '$amount' },
      },
    },
  ]);

  const expenseDistribution = expensesGroup.map((e) => ({
    name: e._id,
    value: e.amount,
  }));

  res.status(200).json({
    success: true,
    message: 'Analytics report generated successfully',
    data: {
      kpis: {
        totalOperationalCost,
        totalFuelCost,
        totalMaintenanceCost,
        avgFuelEfficiency: Number(avgFuelEfficiency.toFixed(2)),
        fleetUtilization: Number(fleetUtilization.toFixed(1)),
        avgROI: Number(avgROI.toFixed(2)),
      },
      vehiclePerformance: vehicleReportData,
      expenseDistribution,
    },
  });
});
