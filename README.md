# Logistics - Fleet & Delivery Management Backend

Backend API for fleet, driver, shipment, route, and reporting management using Node.js, Express, MongoDB, JWT, and bcrypt password hashing.

## Features

- JWT authentication with bcrypt-hashed passwords
- Role-based access for `admin`, `dispatcher`, and `driver`
- Vehicle CRUD with maintenance logs and next-maintenance scheduling
- Driver profiles, availability, shift metadata, and location history
- Shipment lifecycle management with validated status transitions
- Atomic shipment assignment to drivers and vehicles with capacity checks
- Route grouping with totals and estimated sequence
- Audit logging for shipment creation, assignment, and status updates
- Admin reporting for fleet utilization, on-time delivery rate, delays, and driver performance
- CSV export stub for reporting workflows

## Tech Stack

- Node.js
- Express
- MongoDB + Mongoose
- JWT (`jsonwebtoken`)
- Password hashing (`bcryptjs`)

## Project Structure

```text
src/
  config/
  controllers/
  middleware/
  models/
  routes/
  services/
  utils/
scripts/
```

## Setup

1. Clone the repository.
2. Create a `.env` file from `.env.example`.
3. Install dependencies:

```bash
npm install
```

4. Start MongoDB locally or point `MONGODB_URI` to a running instance.
5. Seed sample data:

```bash
npm run seed
```

6. Start the server:

```bash
npm run dev
```

## Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/logistics_backend
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d
LOCATION_HISTORY_LIMIT=50
```

## Seeded Users

- `admin@example.com` / `Password123`
- `dispatcher@example.com` / `Password123`
- `driver@example.com` / `Password123`

## API Summary

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### Users

- `GET /api/users/me`
- `GET /api/users` `admin`

### Vehicles

- `GET /api/vehicles`
- `POST /api/vehicles` `admin`
- `GET /api/vehicles/:id`
- `PUT /api/vehicles/:id` `admin`
- `DELETE /api/vehicles/:id` `admin`
- `POST /api/vehicles/:id/maintenance` `admin`

### Drivers

- `GET /api/drivers` `admin|dispatcher`
- `GET /api/drivers/:id`
- `PUT /api/drivers/:id` `admin`
- `PATCH /api/drivers/:id/location` `driver|dispatcher`
- `GET /api/drivers/:id/shipments` `driver|dispatcher`

### Shipments

- `GET /api/shipments` `admin|dispatcher`
- `POST /api/shipments` `dispatcher|admin`
- `GET /api/shipments/:id`
- `PUT /api/shipments/:id` `dispatcher|admin`
- `POST /api/shipments/assign` `dispatcher|admin`
- `PATCH /api/shipments/:id/status` `driver|dispatcher|admin`

### Routes

- `GET /api/routes` `admin|dispatcher`
- `GET /api/routes/:id`

### Reports

- `GET /api/reports/operations?startDate=2026-05-01&endDate=2026-05-31` `admin`
- `GET /api/reports/operations/export?startDate=2026-05-01&endDate=2026-05-31` `admin`

### Audit Logs

- `GET /api/audit-logs` `admin`

## Sample Request Payloads

### Register Driver

```json
{
  "name": "Driver Two",
  "email": "driver2@example.com",
  "password": "Password123",
  "role": "driver",
  "phone": "9999999994",
  "licenseNumber": "DL-11223344",
  "licenseExpiry": "2028-10-10",
  "contactNumber": "9999999994"
}
```

### Create Vehicle

```json
{
  "registration": "KA09ZZ0011",
  "type": "Mini Truck",
  "capacityWeight": 2500,
  "capacityVolume": 450,
  "status": "available"
}
```

### Create Shipment

```json
{
  "referenceNumber": "SHIP-2001",
  "pickupAddress": "Warehouse C, Bengaluru",
  "dropoffAddress": "Outlet 9, Hubballi",
  "weight": 650,
  "volume": 90,
  "dimensions": { "length": 6, "width": 4, "height": 4 },
  "contents": "Medical supplies",
  "preferredDeliveryWindow": {
    "start": "2026-05-30T09:00:00.000Z",
    "end": "2026-05-31T18:00:00.000Z"
  },
  "priority": "high"
}
```

### Assign Shipments to Route

```json
{
  "shipmentIds": ["<shipmentId1>", "<shipmentId2>"],
  "driverId": "<driverProfileId>",
  "vehicleId": "<vehicleId>",
  "routeName": "Bengaluru North Run",
  "notes": "Prioritize pharmacy stop first"
}
```

### Update Shipment Status with POD

```json
{
  "status": "delivered",
  "note": "Delivered to consignee",
  "proofOfDelivery": {
    "imageUrl": "https://cdn.example.com/pod/ship-2001.jpg",
    "signatureStub": "signed-by-customer",
    "notes": "Front desk acknowledged receipt"
  }
}
```

## Postman Evidence

Include screenshots in the repository under a folder such as `docs/postman/` after testing:

- authentication flow
- vehicle CRUD
- driver location update
- shipment creation
- shipment assignment
- shipment status transitions
- reporting endpoints

This repository currently includes the backend implementation and seed data. Capture Postman screenshots against your local run and add them before submission.
