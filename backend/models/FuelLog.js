import mongoose from 'mongoose';

const fuelLogSchema = new mongoose.Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
    },
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
    },
    liters: {
      type: Number,
      required: true,
    },
    cost: {
      type: Number,
      required: true,
    },
    fuelPricePerLiter: {
      type: Number,
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    odometer: {
      type: Number,
      required: true,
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

// Pre-validate or Pre-save middleware to automatically calculate fuelPricePerLiter
fuelLogSchema.pre('save', function () {
  if (this.liters > 0) {
    this.fuelPricePerLiter = Number((this.cost / this.liters).toFixed(2));
  } else {
    this.fuelPricePerLiter = 0;
  }
});

const FuelLog = mongoose.model('FuelLog', fuelLogSchema);

export default FuelLog;
