const mongoose = require('mongoose');
const { DRIVER_STATUS } = require('../utils/constants');

const locationPointSchema = new mongoose.Schema(
  {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    updatedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const shiftSchema = new mongoose.Schema(
  {
    startTime: Date,
    endTime: Date,
    notes: String
  },
  { _id: false }
);

const driverProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    licenseNumber: { type: String, required: true, unique: true, trim: true },
    licenseExpiry: { type: Date, required: true },
    contactNumber: { type: String, required: true, trim: true },
    availability: { type: Boolean, default: true },
    status: {
      type: String,
      enum: Object.values(DRIVER_STATUS),
      default: DRIVER_STATUS.AVAILABLE
    },
    assignedVehicles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' }],
    shift: shiftSchema,
    latestLocation: locationPointSchema,
    locationHistory: [locationPointSchema],
    performance: {
      completedDeliveries: { type: Number, default: 0 },
      failedDeliveries: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('DriverProfile', driverProfileSchema);
