const ApiError = require('./apiError');

const ensureRequired = (payload, fields) => {
  const missing = fields.filter((field) => payload[field] === undefined || payload[field] === null || payload[field] === '');

  if (missing.length) {
    throw new ApiError(400, 'Validation failed.', { missingFields: missing });
  }
};

const ensurePositiveNumber = (value, field) => {
  if (typeof value !== 'number' || Number.isNaN(value) || value < 0) {
    throw new ApiError(400, `${field} must be a non-negative number.`);
  }
};

const ensureEnum = (value, allowed, field) => {
  if (!allowed.includes(value)) {
    throw new ApiError(400, `${field} must be one of: ${allowed.join(', ')}`);
  }
};

module.exports = {
  ensureRequired,
  ensurePositiveNumber,
  ensureEnum
};
