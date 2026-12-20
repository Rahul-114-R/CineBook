const crypto = require('crypto');
const { promisePool } = require('../config/db');
const bookingRepository = require('../repositories/booking.repository');
const showRepository = require('../repositories/show.repository');
const couponRepository = require('../repositories/coupon.repository');
const notificationRepository = require('../repositories/notification.repository');
const AppError = require('../utils/AppError');

function makeTransactionId() {
  return 'TXN-' + crypto.randomBytes(6).toString('hex').toUpperCase();
}

// Normalize + validate food line items [{ id, quantity }]
function normalizeFood(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return '[]';
  }
  const counts = new Map();
  for (const item of items) {
    const id = Number(item.id || item.food_item_id);
    const qty = Number(item.quantity || item.qty);
    if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(qty) || qty < 1 || qty > 20) {
      throw new AppError('Invalid food item in request', 400);
    }
    counts.set(id, (counts.get(id) || 0) + qty);
  }
  return JSON.stringify([...counts.entries()].map(([food_item_id, quantity]) => ({ id: food_item_id, qty: quantity })));
}

// ----------------------------------------------------------------------------
// createBooking
// 1. validates the request (show, seats, coupon) BEFORE opening the transaction
// 2. runs sp_create_booking atomically inside a transaction - the stored
//    procedure re-validates seat availability with locking, computes every
//    price server-side, inserts booking + seats + food + payment, and (via a
//    trigger) confirms the booking.
// 3. commits only on full success, else ROLLBACK (double-booking impossible)
// ----------------------------------------------------------------------------
async function createBooking({ userId, showId, seatIds, foodItems = [], couponCode = null, paymentMethod = 'UPI', sessionId }) {
  const VALID_METHODS = ['UPI', 'CREDIT_CARD', 'DEBIT_CARD', 'NET_BANKING'];

  if (!Number.isInteger(showId) || showId <= 0) throw new AppError('Invalid show', 400);
  if (!Array.isArray(seatIds) || seatIds.length === 0 || seatIds.length > 12) {
    throw new AppError('Please select between 1 and 12 seats', 400);
  }
  if (!VALID_METHODS.includes(paymentMethod)) throw new AppError('Invalid payment method', 400);

  const normalizedSeats = [...new Set(seatIds.map(Number))];
  if (normalizedSeats.some((s) => !Number.isInteger(s) || s <= 0)) {
    throw new AppError('Invalid seat selection', 400);
  }

  const foodJson = normalizeFood(foodItems);

  // Cheap pre-flight so common failures never reach the transaction.
  const show = await showRepository.findById(showId);
  if (!show || show.status === 'CANCELLED') throw new AppError('Show not found', 404);
  if (new Date(`${show.show_date}T${show.start_time}`) < new Date()) {
    throw new AppError('This show has already started', 400);
  }

  let discountInfo = null;
  if (couponCode) {
    const result = await couponRepository.validate(couponCode);
    if (!result.ok) {
      throw new AppError(`Coupon ${couponCode} is not valid (${result.reason})`, 400);
    }
    discountInfo = result.coupon;
  }

  const conn = await promisePool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await bookingRepository.createViaProcedure(conn, {
      userId,
      showId,
      seatIds: normalizedSeats,
      foodItemsJson: foodJson,
      couponCode,
      paymentMethod,
      transactionId: makeTransactionId(),
      sessionId,
    });

    if (!result.bookingId) throw new AppError('Booking could not be created', 500);

    await conn.commit();

    const booking = await bookingRepository.findById(result.bookingId);
    if (!booking) throw new AppError('Booking could not be retrieved', 500);

    const [seats, food, payment] = await Promise.all([
      bookingRepository.seatsFor(result.bookingId),
      bookingRepository.foodFor(result.bookingId),
      bookingRepository.paymentFor(result.bookingId),
    ]);

    return {
      booking,
      seats,
      food,
      payment,
      priceBreakdown: {
        ticketSubtotal: Number(result.ticketSubtotal),
        foodSubtotal: Number(result.foodSubtotal),
        discountAmount: Number(result.discountAmount),
        convenienceFee: Number(result.convenienceFee),
        taxAmount: Number(result.taxAmount),
        totalAmount: Number(result.totalAmount),
      },
      coupon: discountInfo,
    };
  } catch (err) {
    await conn.rollback();
    // Translate stored-procedure SIGNALs into friendly API errors.
    const msg = String(err.sqlMessage || err.message || '').toLowerCase();
    if (err.code === 'ER_SIGNAL_EXCEPTION') {
      if (msg.includes('seat_already_booked')) {
        throw new AppError('One or more seats were just booked by someone else', 409);
      }
      if (msg.includes('seat_locked_by_other')) {
        throw new AppError('One or more seats are temporarily locked by another user', 409);
      }
      if (msg.includes('show_not_found')) {
        throw new AppError('Show not found or cancelled', 404);
      }
      throw new AppError(err.sqlMessage, 409);
    }
    if (err.code === 'ER_DUP_ENTRY') {
      throw new AppError('One or more seats were just booked by someone else', 409);
    }
    throw err;
  } finally {
    conn.release();
  }
}

// ----------------------------------------------------------------------------
// cancelBooking - runs sp_cancel_booking inside a transaction, then notifies.
// ----------------------------------------------------------------------------
async function cancelBooking({ userId, bookingId, reason = 'User requested cancellation' }) {
  const booking = await bookingRepository.findById(Number(bookingId));
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.user_id !== userId) throw new AppError('You cannot cancel this booking', 403);

  const conn = await promisePool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('CALL sp_cancel_booking(?, ?, ?, @refund)',
      [Number(bookingId), userId, reason || null]);
    const [rows] = await conn.query('SELECT @refund AS refundAmount');
    await conn.commit();

    await notificationRepository.create(userId, {
      type: 'BOOKING_CANCELLED',
      title: `Booking ${booking.booking_code} cancelled`,
      message: `Refund of Rs ${rows[0]?.refundAmount ?? 0} initiated for ${booking.booking_code}.`,
    });

    return { bookingId: Number(bookingId), refundAmount: Number(rows[0]?.refundAmount || 0) };
  } catch (err) {
    await conn.rollback();
    const msg = String(err.sqlMessage || err.message || '').toLowerCase();
    if (err.code === 'ER_SIGNAL_EXCEPTION') {
      if (msg.includes('booking_not_found')) throw new AppError('Booking not found', 404);
      if (msg.includes('not_booking_owner')) throw new AppError('You cannot cancel this booking', 403);
      if (msg.includes('booking_not_cancellable')) throw new AppError('This booking cannot be cancelled', 400);
      if (msg.includes('booking_past_show')) throw new AppError('Cannot cancel a booking after show day', 400);
      throw new AppError(err.sqlMessage, 400);
    }
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { createBooking, cancelBooking, makeTransactionId };