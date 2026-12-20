const bookingService = require('../services/booking.service');
const bookingRepository = require('../repositories/booking.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// POST /api/bookings  { show_id, seat_ids[], food_items[], coupon_code, payment_method }
const createBooking = asyncHandler(async (req, res) => {
  const {
    show_id,
    seat_ids,
    food_items = [],
    coupon_code = null,
    payment_method = 'UPI',
  } = req.body;

  const result = await bookingService.createBooking({
    userId: req.user.user_id,
    showId: show_id,
    seatIds: seat_ids,
    foodItems: food_items,
    couponCode: coupon_code,
    paymentMethod: payment_method,
    sessionId: String(req.sessionID || 'guest-' + req.ip),
  });

  return apiSuccess(res, result, 'Booking confirmed', 201);
});

// POST /api/bookings/:id/cancel
const cancelBooking = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const result = await bookingService.cancelBooking({
    userId: req.user.user_id,
    bookingId: Number(req.params.id),
    reason,
  });
  return apiSuccess(res, result, 'Booking cancelled and refund initiated');
});

// GET /api/bookings/mine?status=&limit=&offset=
const myBookings = asyncHandler(async (req, res) => {
  const { status, limit = 20, offset = 0 } = req.query;
  const bookings = await bookingRepository.listByUser(req.user.user_id, {
    status,
    limit: Number(limit),
    offset: Number(offset),
  });
  apiSuccess(res, { bookings });
});

// GET /api/bookings/:id - owner, admin or assigned manager
const getBooking = asyncHandler(async (req, res) => {
  const bookingId = Number(req.params.id);
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) throw new AppError('Booking not found', 404);

  const isOwner = booking.user_id === req.user.user_id;
  const isAdmin = req.user.role === 'ADMIN';
  if (!isOwner && !isAdmin) throw new AppError('You cannot view this booking', 403);

  const [seats, food, payment] = await Promise.all([
    bookingRepository.seatsFor(bookingId),
    bookingRepository.foodFor(bookingId),
    bookingRepository.paymentFor(bookingId),
  ]);

  apiSuccess(res, { booking, seats, food, payment });
});

module.exports = { createBooking, cancelBooking, myBookings, getBooking };