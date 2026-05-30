const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json({ success: true, data: users });
});

const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

module.exports = {
  getUsers,
  getProfile
};
