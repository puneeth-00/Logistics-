const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    dispatcher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'DriverProfile', required: true },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    shipments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' }],
    estimatedSequence: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' }],
    totals: {
      shipmentCount: { type: Number, default: 0 },
      totalWeight: { type: Number, default: 0 },
      totalVolume: { type: Number, default: 0 }
    },
    plannedDate: { type: Date, default: Date.now },
    notes: String
  },
  { timestamps: true }
);

module.exports = mongoose.model('Route', routeSchema);
