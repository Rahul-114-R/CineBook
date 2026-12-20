const { promisePool } = require('../config/db');
const bookingRepository = require('../repositories/booking.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// GET /api/manager/dashboard - sp_get_theatre_manager_dashboard (scoped)
const getDashboard = asyncHandler(async (req, res) => {
  const theatreId = req.managedTheatreId;
  const [rows] = await promisePool.query('CALL sp_get_theatre_manager_dashboard(?)', [theatreId]);
  const [kpis, upcomingShows] = rows;
  apiSuccess(res, { theatreId, kpis: kpis[0], upcomingShows });
});

// GET /api/manager/bookings - bookings for the manager's theatre only
const listBookings = asyncHandler(async (req, res) => {
  const theatreId = req.managedTheatreId;
  const { status, limit = 50, offset = 0 } = req.query;

  const where = ['sc.theatre_id = ?'];
  const vals = [theatreId];
  if (status) { where.push('b.status = ?'); vals.push(status); }

  const [rows] = await promisePool.query(
    `SELECT b.booking_id, b.booking_code, b.status, b.total_amount, b.created_at,
            u.name AS user_name, u.email AS user_email,
            m.title AS movie_title, sc.name AS screen_name,
            s.show_date, s.start_time
       FROM bookings b
       INNER JOIN users u  ON u.user_id = b.user_id
       INNER JOIN shows s  ON s.show_id = b.show_id
       INNER JOIN movies m ON m.movie_id = s.movie_id
       INNER JOIN screens sc ON sc.screen_id = s.screen_id
      WHERE ${where.join(' AND ')}
      ORDER BY b.created_at DESC
      LIMIT ? OFFSET ?`,
    [...vals, limit, offset]
  );
  apiSuccess(res, { bookings: rows });
});

// GET /api/manager/show/:showId/bookings - which seats are booked on a show
const showOccupancy = asyncHandler(async (req, res) => {
  const theatreId = req.managedTheatreId;
  const showId = Number(req.params.showId);
  const [showRows] = await promisePool.query(
    `SELECT s.show_id, s.show_date, s.start_time, sc.screen_id, sc.name AS screen_name
       FROM shows s
       INNER JOIN screens sc ON sc.screen_id = s.screen_id
      WHERE s.show_id = ? AND sc.theatre_id = ? LIMIT 1`,
    [showId, theatreId]
  );
  if (!showRows.length) throw new AppError('Show not found in your theatre', 404);

  const [bookings] = await promisePool.query(
    `SELECT bs.booking_seat_id, s.row_code, s.seat_number, sc.name AS category_name,
            bs.booking_id, b.booking_code, b.status
       FROM booking_seats bs
       INNER JOIN seats s           ON s.seat_id = bs.seat_id
       INNER JOIN seat_categories sc ON sc.category_id = bs.category_id
       INNER JOIN bookings b         ON b.booking_id = bs.booking_id
      WHERE bs.show_id = ?
      ORDER BY s.row_code, s.seat_number`,
    [showId]
  );
  apiSuccess(res, { show: showRows[0], bookings });
});

module.exports = { getDashboard, listBookings, showOccupancy };