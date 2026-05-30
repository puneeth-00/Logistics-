const express = require('express');
const { getUsers, getProfile } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.get('/me', protect, getProfile);
router.get('/', protect, authorize(USER_ROLES.ADMIN), getUsers);

module.exports = router;
