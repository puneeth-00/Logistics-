const Shipment = require('../models/Shipment');
const Vehicle = require('../models/Vehicle');
const DriverProfile = require('../models/DriverProfile');
const asyncHandler = require('../utils/asyncHandler');
const { SHIPMENT_STATUS } = require('../utils/constants');

const buildDateFilter = (startDate, endDate) => {
  const filter = {};
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) {
      filter.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      filter.createdAt.$lte = new Date(endDate);
    }
  }
  return filter;
};

const getOperationalReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const shipmentFilter = buildDateFilter(startDate, endDate);

  const [fleet, shipments, drivers] = await Promise.all([
    Vehicle.find(),
    Shipment.find(shipmentFilter),
    DriverProfile.find().populate('user', 'name email')
  ]);

  const totalFleet = fleet.length;
  const utilizedFleet = fleet.filter((vehicle) => vehicle.status === 'in-service').length;
  const deliveredShipments = shipments.filter((shipment) => shipment.status === SHIPMENT_STATUS.DELIVERED);
  const delayedShipments = deliveredShipments.filter(
    (shipment) =>
      shipment.deliveredAt &&
      shipment.preferredDeliveryWindow?.end &&
      shipment.deliveredAt > shipment.preferredDeliveryWindow.end
  );

  const onTimeRate = deliveredShipments.length
    ? Number((((deliveredShipments.length - delayedShipments.length) / deliveredShipments.length) * 100).toFixed(2))
    : 0;

  const driverPerformance = await Promise.all(
    drivers.map(async (driver) => {
      const [completed, failed] = await Promise.all([
        Shipment.countDocuments({
          assignedDriver: driver._id,
          status: SHIPMENT_STATUS.DELIVERED
        }),
        Shipment.countDocuments({
          assignedDriver: driver._id,
          status: SHIPMENT_STATUS.FAILED
        })
      ]);

      return {
        driverId: driver._id,
        driverName: driver.user?.name,
        completedDeliveries: completed,
        failedDeliveries: failed
      };
    })
  );

  res.json({
    success: true,
    data: {
      dateRange: { startDate, endDate },
      fleetUtilization: {
        totalFleet,
        utilizedFleet,
        utilizationRate: totalFleet ? Number(((utilizedFleet / totalFleet) * 100).toFixed(2)) : 0
      },
      shipments: {
        total: shipments.length,
        delivered: deliveredShipments.length,
        delayed: delayedShipments.length,
        onTimeRate
      },
      driverPerformance
    }
  });
});

const exportCsvStub = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const csv = [
    'report,startDate,endDate,message',
    `operations,${startDate || ''},${endDate || ''},"CSV export stub - integrate file streaming here"`
  ].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="operations-report.csv"');
  res.status(200).send(csv);
});

module.exports = {
  getOperationalReport,
  exportCsvStub
};
