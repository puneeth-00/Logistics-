const express = require('express');
const {
  createShipment,
  getShipments,
  getShipmentById,
  updateShipment,
  assignShipmentBatch,
  updateShipmentStatus
} = require('../controllers/shipmentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router
  .route('/')
  .get(protect, authorize(USER_ROLES.ADMIN, USER_ROLES.DISPATCHER), getShipments)
  .post(protect, authorize(USER_ROLES.DISPATCHER, USER_ROLES.ADMIN), createShipment);

router.post('/assign', protect, authorize(USER_ROLES.DISPATCHER, USER_ROLES.ADMIN), assignShipmentBatch);
router.patch('/:id/status', protect, authorize(USER_ROLES.DRIVER, USER_ROLES.DISPATCHER, USER_ROLES.ADMIN), updateShipmentStatus);

router
  .route('/:id')
  .get(protect, getShipmentById)
  .put(protect, authorize(USER_ROLES.DISPATCHER, USER_ROLES.ADMIN), updateShipment);

module.exports = router;
