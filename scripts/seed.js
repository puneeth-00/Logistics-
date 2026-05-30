const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const DriverProfile = require('../src/models/DriverProfile');
const Vehicle = require('../src/models/Vehicle');
const Shipment = require('../src/models/Shipment');
const { USER_ROLES } = require('../src/utils/constants');

dotenv.config();

const seed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    DriverProfile.deleteMany({}),
    Vehicle.deleteMany({}),
    Shipment.deleteMany({})
  ]);

  const [admin, dispatcher, driverUser] = await User.create([
    {
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Password123',
      role: USER_ROLES.ADMIN,
      phone: '9999999991'
    },
    {
      name: 'Dispatch User',
      email: 'dispatcher@example.com',
      password: 'Password123',
      role: USER_ROLES.DISPATCHER,
      phone: '9999999992'
    },
    {
      name: 'Driver User',
      email: 'driver@example.com',
      password: 'Password123',
      role: USER_ROLES.DRIVER,
      phone: '9999999993'
    }
  ]);

  const vehicle = await Vehicle.create({
    registration: 'KA01AB1234',
    type: 'Truck',
    capacityWeight: 5000,
    capacityVolume: 900,
    status: 'available'
  });

  const driverProfile = await DriverProfile.create({
    user: driverUser._id,
    licenseNumber: 'DL-99887766',
    licenseExpiry: new Date('2028-12-31'),
    contactNumber: '9999999993',
    assignedVehicles: [vehicle._id]
  });

  await Shipment.create([
    {
      referenceNumber: 'SHIP-1001',
      pickupAddress: 'Warehouse A, Bengaluru',
      dropoffAddress: 'Store 14, Mysuru',
      weight: 1200,
      volume: 200,
      dimensions: { length: 12, width: 10, height: 8 },
      contents: 'Retail electronics',
      preferredDeliveryWindow: {
        start: new Date(),
        end: new Date(Date.now() + 1000 * 60 * 60 * 24)
      },
      priority: 'high',
      statusHistory: [{ status: 'created', note: 'Seeded shipment', updatedBy: dispatcher._id }]
    },
    {
      referenceNumber: 'SHIP-1002',
      pickupAddress: 'Warehouse B, Bengaluru',
      dropoffAddress: 'Customer Hub, Mangaluru',
      weight: 900,
      volume: 150,
      dimensions: { length: 8, width: 8, height: 6 },
      contents: 'Consumer packaged goods',
      preferredDeliveryWindow: {
        start: new Date(),
        end: new Date(Date.now() + 1000 * 60 * 60 * 36)
      },
      priority: 'medium',
      statusHistory: [{ status: 'created', note: 'Seeded shipment', updatedBy: dispatcher._id }]
    }
  ]);

  console.log('Seed complete');
  console.log({
    admin: admin.email,
    dispatcher: dispatcher.email,
    driver: driverUser.email,
    seededDriverProfileId: driverProfile._id.toString(),
    seededVehicleId: vehicle._id.toString()
  });

  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error('Seed failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
