const User = require('../models/User');
const DriverProfile = require('../models/DriverProfile');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/token');
const { USER_ROLES } = require('../utils/constants');
const { ensureRequired } = require('../utils/validators');

const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role,
    phone,
    licenseNumber,
    licenseExpiry,
    contactNumber
  } = req.body;

  ensureRequired(req.body, ['name', 'email', 'password', 'role']);

  if (!Object.values(USER_ROLES).includes(role)) {
    throw new ApiError(400, 'Invalid role supplied.');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'User already exists with this email.');
  }

  const user = await User.create({ name, email, password, role, phone });

  if (role === USER_ROLES.DRIVER) {
    if (!licenseNumber || !licenseExpiry || !contactNumber) {
      throw new ApiError(400, 'Driver registration requires licenseNumber, licenseExpiry, and contactNumber.');
    }

    await DriverProfile.create({
      user: user._id,
      licenseNumber,
      licenseExpiry,
      contactNumber
    });
  }

  res.status(201).json({
    success: true,
    message: 'User registered successfully.',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token: generateToken(user)
    }
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  ensureRequired(req.body, ['email', 'password']);

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  res.json({
    success: true,
    message: 'Login successful.',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token: generateToken(user)
    }
  });
});

module.exports = {
  register,
  login
};
