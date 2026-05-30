const express = require('express');
const {
  getDrivers,
  getDriverById,
  updateDriver,
  updateDriverLocation,
  getAssignedShipments
} = require('../controllers/driverController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.get('/', protect, authorize(USER_ROLES.ADMIN, USER_ROLES.DISPATCHER), getDrivers);
router.get('/:id', protect, authorize(USER_ROLES.ADMIN, USER_ROLES.DISPATCHER, USER_ROLES.DRIVER), getDriverById);
router.put('/:id', protect, authorize(USER_ROLES.ADMIN), updateDriver);
router.patch('/:id/location', protect, authorize(USER_ROLES.DRIVER, USER_ROLES.DISPATCHER), updateDriverLocation);
router.get('/:id/shipments', protect, authorize(USER_ROLES.DRIVER, USER_ROLES.DISPATCHER), getAssignedShipments);

module.exports = router;
