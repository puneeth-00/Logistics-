const Route = require('../models/Route');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');

const getRoutes = asyncHandler(async (req, res) => {
  const routes = await Route.find()
    .populate({
      path: 'driver',
      populate: { path: 'user', select: 'name email' }
    })
    .populate('vehicle')
    .populate('shipments')
    .populate('dispatcher', 'name email');

  res.json({ success: true, data: routes });
});

const getRouteById = asyncHandler(async (req, res) => {
  const route = await Route.findById(req.params.id)
    .populate({
      path: 'driver',
      populate: { path: 'user', select: 'name email' }
    })
    .populate('vehicle shipments dispatcher');

  if (!route) {
    throw new ApiError(404, 'Route not found.');
  }

  res.json({ success: true, data: route });
});

module.exports = {
  getRoutes,
  getRouteById
};
