const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');

const getAuditLogs = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find()
    .populate('actor', 'name email role')
    .sort({ createdAt: -1 })
    .limit(200);

  res.json({ success: true, data: logs });
});

module.exports = {
  getAuditLogs
};
