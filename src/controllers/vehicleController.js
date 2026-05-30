const Vehicle = require('../models/Vehicle');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { VEHICLE_STATUS } = require('../utils/constants');
const { ensurePositiveNumber, ensureRequired } = require('../utils/validators');

const createVehicle = asyncHandler(async (req, res) => {
  ensureRequired(req.body, ['registration', 'type', 'capacityWeight', 'capacityVolume']);
  ensurePositiveNumber(req.body.capacityWeight, 'capacityWeight');
  ensurePositiveNumber(req.body.capacityVolume, 'capacityVolume');
  const vehicle = await Vehicle.create(req.body);
  res.status(201).json({ success: true, data: vehicle });
});

const getVehicles = asyncHandler(async (req, res) => {
  const vehicles = await Vehicle.find().sort({ createdAt: -1 });
  res.json({ success: true, data: vehicles });
});

const getVehicleById = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) {
    throw new ApiError(404, 'Vehicle not found.');
  }
  res.json({ success: true, data: vehicle });
});

const updateVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  if (!vehicle) {
    throw new ApiError(404, 'Vehicle not found.');
  }

  res.json({ success: true, data: vehicle });
});

const deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
  if (!vehicle) {
    throw new ApiError(404, 'Vehicle not found.');
  }
  res.json({ success: true, message: 'Vehicle deleted successfully.' });
});

const addMaintenanceLog = asyncHandler(async (req, res) => {
  const { description, cost, nextMaintenanceDate, markUnavailable } = req.body;
  ensureRequired(req.body, ['description']);
  const vehicle = await Vehicle.findById(req.params.id);

  if (!vehicle) {
    throw new ApiError(404, 'Vehicle not found.');
  }

  vehicle.maintenanceLogs.push({ description, cost, nextMaintenanceDate });
  if (nextMaintenanceDate) {
    vehicle.nextMaintenanceDate = nextMaintenanceDate;
  }
  if (markUnavailable) {
    vehicle.status = VEHICLE_STATUS.MAINTENANCE;
  }

  await vehicle.save();
  res.json({ success: true, data: vehicle });
});

module.exports = {
  createVehicle,
  getVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
  addMaintenanceLog
};
