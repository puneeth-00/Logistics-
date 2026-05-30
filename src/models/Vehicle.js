const mongoose = require('mongoose');
const { VEHICLE_STATUS } = require('../utils/constants');

const maintenanceLogSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true, default: Date.now },
    description: { type: String, required: true },
    cost: { type: Number, default: 0 },
    nextMaintenanceDate: { type: Date }
  },
  { _id: false }
);

const vehicleSchema = new mongoose.Schema(
  {
    registration: { type: String, required: true, unique: true, trim: true },
    type: { type: String, required: true, trim: true },
    capacityWeight: { type: Number, required: true, min: 0 },
    capacityVolume: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: Object.values(VEHICLE_STATUS),
      default: VEHICLE_STATUS.AVAILABLE
    },
    maintenanceLogs: [maintenanceLogSchema],
    nextMaintenanceDate: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
