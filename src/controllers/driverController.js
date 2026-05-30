const DriverProfile = require('../models/DriverProfile');
const Shipment = require('../models/Shipment');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { SHIPMENT_STATUS } = require('../utils/constants');
const { ensureRequired } = require('../utils/validators');

const getDrivers = asyncHandler(async (req, res) => {
  const drivers = await DriverProfile.find()
    .populate('user', 'name email role phone')
    .populate('assignedVehicles');
  res.json({ success: true, data: drivers });
});

const getDriverById = asyncHandler(async (req, res) => {
  const driver = await DriverProfile.findById(req.params.id)
    .populate('user', 'name email role phone')
    .populate('assignedVehicles');

  if (!driver) {
    throw new ApiError(404, 'Driver not found.');
  }

  res.json({ success: true, data: driver });
});

const updateDriver = asyncHandler(async (req, res) => {
  const driver = await DriverProfile.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  })
    .populate('user', 'name email role phone')
    .populate('assignedVehicles');

  if (!driver) {
    throw new ApiError(404, 'Driver not found.');
  }

  res.json({ success: true, data: driver });
});

const updateDriverLocation = asyncHandler(async (req, res) => {
  const { latitude, longitude } = req.body;
  ensureRequired(req.body, ['latitude', 'longitude']);
  const driver = await DriverProfile.findById(req.params.id);

  if (!driver) {
    throw new ApiError(404, 'Driver not found.');
  }

  const point = { latitude, longitude, updatedAt: new Date() };
  const historyLimit = Number(process.env.LOCATION_HISTORY_LIMIT || 50);

  driver.latestLocation = point;
  driver.locationHistory.push(point);
  if (driver.locationHistory.length > historyLimit) {
    driver.locationHistory = driver.locationHistory.slice(-historyLimit);
  }

  await driver.save();
  res.json({ success: true, data: driver });
});

const getAssignedShipments = asyncHandler(async (req, res) => {
  const shipments = await Shipment.find({
    assignedDriver: req.params.id,
    status: { $in: [SHIPMENT_STATUS.ASSIGNED, SHIPMENT_STATUS.PICKED_UP, SHIPMENT_STATUS.IN_TRANSIT] }
  }).sort({ createdAt: -1 });

  res.json({ success: true, data: shipments });
});

module.exports = {
  getDrivers,
  getDriverById,
  updateDriver,
  updateDriverLocation,
  getAssignedShipments
};
