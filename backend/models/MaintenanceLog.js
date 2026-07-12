import mongoose from 'mongoose';

const maintenanceLogSchema = new mongoose.Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
    },
    maintenanceType: {
      type: String,
      required: true,
      enum: ['Routine', 'Repair', 'Inspection', 'Breakdown', 'Oil Change', 'Tyre Replacement', 'Other'],
    },
    description: {
      type: String,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    completionDate: {
      type: Date,
    },
    cost: {
      type: Number,
      required: true,
      default: 0,
    },
    serviceProvider: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['Scheduled', 'In Progress', 'Completed'],
      default: 'Scheduled',
    },
    odometerAtService: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const MaintenanceLog = mongoose.model('MaintenanceLog', maintenanceLogSchema);

export default MaintenanceLog;
