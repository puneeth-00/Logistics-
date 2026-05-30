const Shipment = require('../models/Shipment');
const DriverProfile = require('../models/DriverProfile');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { ALLOWED_STATUS_TRANSITIONS, SHIPMENT_STATUS, USER_ROLES } = require('../utils/constants');
const { assignShipments } = require('../services/assignmentService');
const { logAudit } = require('../services/auditService');
const { ensureRequired, ensurePositiveNumber } = require('../utils/validators');

const createShipment = asyncHandler(async (req, res) => {
  ensureRequired(req.body, [
    'referenceNumber',
    'pickupAddress',
    'dropoffAddress',
    'weight',
    'volume',
    'contents',
    'preferredDeliveryWindow'
  ]);
  ensurePositiveNumber(req.body.weight, 'weight');
  ensurePositiveNumber(req.body.volume, 'volume');

  const shipment = await Shipment.create({
    ...req.body,
    statusHistory: [
      {
        status: SHIPMENT_STATUS.CREATED,
        note: 'Shipment created.',
        updatedBy: req.user._id
      }
    ]
  });

  await logAudit({
    action: 'shipment.created',
    entityType: 'Shipment',
    entityId: shipment._id,
    actor: req.user._id,
    metadata: { referenceNumber: shipment.referenceNumber }
  });

  res.status(201).json({ success: true, data: shipment });
});

const getShipments = asyncHandler(async (req, res) => {
  const shipments = await Shipment.find()
    .populate({
      path: 'assignedDriver',
      populate: { path: 'user', select: 'name email' }
    })
    .populate('assignedVehicle route')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: shipments });
});

const getShipmentById = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findById(req.params.id)
    .populate({
      path: 'assignedDriver',
      populate: { path: 'user', select: 'name email' }
    })
    .populate('assignedVehicle route');

  if (!shipment) {
    throw new ApiError(404, 'Shipment not found.');
  }

  res.json({ success: true, data: shipment });
});

const updateShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  if (!shipment) {
    throw new ApiError(404, 'Shipment not found.');
  }

  res.json({ success: true, data: shipment });
});

const assignShipmentBatch = asyncHandler(async (req, res) => {
  const { shipmentIds, driverId, vehicleId, routeName, notes } = req.body;
  ensureRequired(req.body, ['shipmentIds', 'driverId', 'vehicleId', 'routeName']);
  if (!Array.isArray(shipmentIds) || shipmentIds.length === 0) {
    throw new ApiError(400, 'shipmentIds must be a non-empty array.');
  }
  const route = await assignShipments({
    shipmentIds,
    driverId,
    vehicleId,
    dispatcherId: req.user._id,
    routeName,
    notes
  });

  res.json({ success: true, data: route });
});

const updateShipmentStatus = asyncHandler(async (req, res) => {
  const { status, note, proofOfDelivery } = req.body;
  ensureRequired(req.body, ['status']);
  const shipment = await Shipment.findById(req.params.id);

  if (!shipment) {
    throw new ApiError(404, 'Shipment not found.');
  }

  if (req.user.role === USER_ROLES.DRIVER) {
    const driverProfile = await DriverProfile.findOne({ user: req.user._id });
    if (!driverProfile || String(shipment.assignedDriver) !== String(driverProfile._id)) {
      throw new ApiError(403, 'Driver can only update assigned shipments.');
    }
  }

  const allowedTransitions = ALLOWED_STATUS_TRANSITIONS[shipment.status] || [];
  if (!allowedTransitions.includes(status)) {
    throw new ApiError(400, `Cannot transition shipment from ${shipment.status} to ${status}.`);
  }

  shipment.status = status;
  shipment.statusHistory.push({
    status,
    note,
    updatedBy: req.user._id
  });

  if (status === SHIPMENT_STATUS.DELIVERED) {
    shipment.deliveredAt = new Date();
    shipment.proofOfDelivery = {
      ...shipment.proofOfDelivery,
      ...proofOfDelivery
    };

    if (!shipment.proofOfDelivery?.imageUrl && !shipment.proofOfDelivery?.signatureStub) {
      throw new ApiError(400, 'Delivered shipments require proofOfDelivery metadata.');
    }
  }

  if (proofOfDelivery && status !== SHIPMENT_STATUS.DELIVERED) {
    shipment.proofOfDelivery = {
      ...shipment.proofOfDelivery,
      ...proofOfDelivery
    };
  }

  await shipment.save();

  await logAudit({
    action: 'shipment.status.updated',
    entityType: 'Shipment',
    entityId: shipment._id,
    actor: req.user._id,
    metadata: { status, note }
  });

  res.json({ success: true, data: shipment });
});

module.exports = {
  createShipment,
  getShipments,
  getShipmentById,
  updateShipment,
  assignShipmentBatch,
  updateShipmentStatus
};
