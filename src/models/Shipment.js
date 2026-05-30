const mongoose = require('mongoose');
const { SHIPMENT_STATUS } = require('../utils/constants');

const shipmentSchema = new mongoose.Schema(
  {
    referenceNumber: { type: String, required: true, unique: true, trim: true },
    pickupAddress: { type: String, required: true },
    dropoffAddress: { type: String, required: true },
    weight: { type: Number, required: true, min: 0 },
    volume: { type: Number, required: true, min: 0 },
    dimensions: {
      length: { type: Number, default: 0 },
      width: { type: Number, default: 0 },
      height: { type: Number, default: 0 }
    },
    contents: { type: String, required: true },
    preferredDeliveryWindow: {
      start: { type: Date, required: true },
      end: { type: Date, required: true }
    },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: {
      type: String,
      enum: Object.values(SHIPMENT_STATUS),
      default: SHIPMENT_STATUS.CREATED
    },
    assignedDriver: { type: mongoose.Schema.Types.ObjectId, ref: 'DriverProfile' },
    assignedVehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
    estimatedDeliveryAt: { type: Date },
    deliveredAt: { type: Date },
    proofOfDelivery: {
      imageUrl: String,
      signatureStub: String,
      notes: String
    },
    statusHistory: [
      {
        status: { type: String, enum: Object.values(SHIPMENT_STATUS) },
        timestamp: { type: Date, default: Date.now },
        note: String,
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Shipment', shipmentSchema);
