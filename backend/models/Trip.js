import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema(
  {
    tripId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    source: {
      type: String,
      required: true,
      trim: true,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      required: true,
    },
    cargoWeight: {
      type: Number,
      required: true,
    },
    plannedDistance: {
      type: Number,
      required: true,
    },
    actualDistance: {
      type: Number,
      default: 0,
    },
    revenue: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['Draft', 'Dispatched', 'Completed', 'Cancelled'],
      default: 'Draft',
    },
    dispatchDate: {
      type: Date,
    },
    completionDate: {
      type: Date,
    },
    startingOdometer: {
      type: Number,
      required: true,
    },
    finalOdometer: {
      type: Number,
    },
    fuelConsumed: {
      type: Number,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Trip = mongoose.model('Trip', tripSchema);

export default Trip;
