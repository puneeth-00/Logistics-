const express = require('express');
const { getOperationalReport, exportCsvStub } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { USER_ROLES } = require('../utils/constants');

const router = express.Router();

router.get('/operations', protect, authorize(USER_ROLES.ADMIN), getOperationalReport);
router.get('/operations/export', protect, authorize(USER_ROLES.ADMIN), exportCsvStub);

module.exports = router;
