const express = require('express');
const { getRoutes, getRouteById } = require('../controllers/routeController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.get('/', protect, authorize(USER_ROLES.ADMIN, USER_ROLES.DISPATCHER), getRoutes);
router.get('/:id', protect, authorize(USER_ROLES.ADMIN, USER_ROLES.DISPATCHER, USER_ROLES.DRIVER), getRouteById);

module.exports = router;
