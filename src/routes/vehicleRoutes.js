const express = require('express');
const {
  createVehicle,
  getVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
  addMaintenanceLog
} = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router
  .route('/')
  .get(protect, getVehicles)
  .post(protect, authorize(USER_ROLES.ADMIN), createVehicle);

router
  .route('/:id')
  .get(protect, getVehicleById)
  .put(protect, authorize(USER_ROLES.ADMIN), updateVehicle)
  .delete(protect, authorize(USER_ROLES.ADMIN), deleteVehicle);

router.post('/:id/maintenance', protect, authorize(USER_ROLES.ADMIN), addMaintenanceLog);

module.exports = router;
