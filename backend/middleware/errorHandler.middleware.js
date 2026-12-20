const { apiError } = require('../utils/response');

const KNOWN_SIGNALS = {
  seat_already_booked: ['Seat already booked by someone else', 409],
  seat_locked_by_other: ['Seat temporarily locked by another user', 409],
  booking_not_found: ['Booking not found', 404],
  not_booking_owner: ['You cannot modify this booking', 403],
  booking_not_cancellable: ['This booking cannot be cancelled', 400],
  booking_past_show: ['Cannot modify a booking after show day', 400],
  show_not_found: ['Show not found', 404],
  seats_required: ['At least one seat is required', 400],
  invalid_payment_method: ['Invalid payment method', 400],
};

// Centralized error handler - maps AppError/known codes to HTTP statuses.
function errorHandler(err, req, res, next) {
  const isDev = process.env.NODE_ENV !== 'production';
  if (isDev) {
    console.error(`[${req.method} ${req.originalUrl}]`, err.stack || err);
  } else {
    console.error(`[${req.method} ${req.originalUrl}]`, err.message || err);
  }

  // AppError raised by controllers/services with explicit status.
  if (err.name === 'AppError') {
    return apiError(res, err.message, err.status, err.details);
  }

  // Duplicate entry (UNIQUE constraint).
  if (err.code === 'ER_DUP_ENTRY') {
    return apiError(res, 'A record with that value already exists', 409);
  }

  // Violated foreign key.
  if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_NO_REFERENCED_ROW_2') {
    return apiError(res, 'Operation conflicts with existing records', 409);
  }

  // Stored procedure SIGNAL errors. Only surface friendly, whitelisted
  // messages - never raw SQL text.
  if (err.code === 'ER_SIGNAL_EXCEPTION') {
    const key = String(err.sqlMessage || '').trim();
    if (KNOWN_SIGNALS[key]) {
      const [msg, status] = KNOWN_SIGNALS[key];
      return apiError(res, msg, status);
    }
    return apiError(res, 'Request could not be completed', 400);
  }

  // Session expiry / database down.
  if (err.name === 'TypeError' && /connect/.test(err.message)) {
    return apiError(res, 'Database connection failed', 500);
  }

  // JSON body parse failures.
  if (err.type === 'entity.parse.failed') {
    return apiError(res, 'Invalid JSON payload', 400);
  }

  // Payload too large.
  if (err.type === 'entity.too.large') {
    return apiError(res, 'Request payload too large', 413);
  }

  return apiError(res, 'Internal server error', 500);
}

module.exports = errorHandler;