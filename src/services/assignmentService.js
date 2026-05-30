const mongoose = require('mongoose');
const DriverProfile = require('../models/DriverProfile');
const Shipment = require('../models/Shipment');
const Vehicle = require('../models/Vehicle');
const Route = require('../models/Route');
const ApiError = require('../utils/apiError');
const {
  DRIVER_STATUS,
  SHIPMENT_STATUS,
  VEHICLE_STATUS
} = require('../utils/constants');
const { logAudit } = require('./auditService');

const getAssignedShipmentTotals = async (vehicleId, session, excludeShipmentIds = []) => {
  const assignedStatuses = [
    SHIPMENT_STATUS.ASSIGNED,
    SHIPMENT_STATUS.PICKED_UP,
    SHIPMENT_STATUS.IN_TRANSIT
  ];

  const match = {
    assignedVehicle: new mongoose.Types.ObjectId(vehicleId),
    status: { $in: assignedStatuses }
  };

  if (excludeShipmentIds.length) {
    match._id = { $nin: excludeShipmentIds.map((id) => new mongoose.Types.ObjectId(id)) };
  }

  const [result] = await Shipment.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalWeight: { $sum: '$weight' },
        totalVolume: { $sum: '$volume' }
      }
    }
  ]).session(session);

  return {
    totalWeight: result?.totalWeight || 0,
    totalVolume: result?.totalVolume || 0
  };
};

const assertDriverVehicleAvailability = (driver, vehicle) => {
  if (!driver.availability || driver.status === DRIVER_STATUS.OFF_DUTY) {
    throw new ApiError(400, 'Driver is not available for assignment.');
  }

  if (vehicle.status !== VEHICLE_STATUS.AVAILABLE && vehicle.status !== VEHICLE_STATUS.IN_SERVICE) {
    throw new ApiError(400, 'Vehicle is not assignable in its current status.');
  }
};

const assignShipments = async ({ shipmentIds, driverId, vehicleId, dispatcherId, routeName, notes }) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const [shipments, driver, vehicle] = await Promise.all([
      Shipment.find({ _id: { $in: shipmentIds } }).session(session),
      DriverProfile.findById(driverId).session(session),
      Vehicle.findById(vehicleId).session(session)
    ]);

    if (shipments.length !== shipmentIds.length) {
      throw new ApiError(404, 'One or more shipments were not found.');
    }

    if (!driver || !vehicle) {
      throw new ApiError(404, 'Driver or vehicle not found.');
    }

    assertDriverVehicleAvailability(driver, vehicle);

    shipments.forEach((shipment) => {
      if (shipment.status !== SHIPMENT_STATUS.CREATED) {
        throw new ApiError(400, `Shipment ${shipment.referenceNumber} is not in created status.`);
      }
    });

    const existingTotals = await getAssignedShipmentTotals(vehicleId, session);
    const newWeight = shipments.reduce((sum, shipment) => sum + shipment.weight, existingTotals.totalWeight);
    const newVolume = shipments.reduce((sum, shipment) => sum + shipment.volume, existingTotals.totalVolume);

    if (newWeight > vehicle.capacityWeight || newVolume > vehicle.capacityVolume) {
      throw new ApiError(409, 'Vehicle capacity exceeded by assignment request.', {
        capacityWeight: vehicle.capacityWeight,
        capacityVolume: vehicle.capacityVolume,
        attemptedWeight: newWeight,
        attemptedVolume: newVolume
      });
    }

    const route = await Route.create(
      [
        {
          name: routeName,
          dispatcher: dispatcherId,
          driver: driverId,
          vehicle: vehicleId,
          shipments: shipmentIds,
          estimatedSequence: shipmentIds,
          totals: {
            shipmentCount: shipments.length,
            totalWeight: shipments.reduce((sum, shipment) => sum + shipment.weight, 0),
            totalVolume: shipments.reduce((sum, shipment) => sum + shipment.volume, 0)
          },
          notes
        }
      ],
      { session }
    );

    await Promise.all(
      shipments.map((shipment) => {
        shipment.assignedDriver = driverId;
        shipment.assignedVehicle = vehicleId;
        shipment.route = route[0]._id;
        shipment.status = SHIPMENT_STATUS.ASSIGNED;
        shipment.statusHistory.push({
          status: SHIPMENT_STATUS.ASSIGNED,
          note: `Assigned to route ${route[0].name}`,
          updatedBy: dispatcherId
        });

        return shipment.save({ session });
      })
    );

    driver.status = DRIVER_STATUS.ON_DUTY;
    driver.availability = false;
    if (!driver.assignedVehicles.some((assignedVehicleId) => String(assignedVehicleId) === String(vehicleId))) {
      driver.assignedVehicles.push(vehicleId);
    }
    await driver.save({ session });

    vehicle.status = VEHICLE_STATUS.IN_SERVICE;
    await vehicle.save({ session });

    await logAudit({
      action: 'shipment.assignment.created',
      entityType: 'Route',
      entityId: route[0]._id,
      actor: dispatcherId,
      metadata: { shipmentIds, driverId, vehicleId, routeName },
      session
    });

    await session.commitTransaction();
    return Route.findById(route[0]._id)
      .populate('driver', 'licenseNumber contactNumber status')
      .populate('vehicle')
      .populate('shipments');
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

module.exports = {
  assignShipments,
  getAssignedShipmentTotals
};
