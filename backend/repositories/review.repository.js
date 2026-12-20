const { promisePool } = require('../config/db');

// Only users who booked (CONFIRMED/COMPLETED) this movie may review it.
async function hasEligibleBooking(userId, movieId) {
  const [rows] = await promisePool.query(
    `SELECT COUNT(*) AS cnt
       FROM bookings b
       INNER JOIN shows s ON s.show_id = b.show_id
      WHERE b.user_id = ?
        AND s.movie_id = ?
        AND b.status IN ('CONFIRMED','COMPLETED')`,
    [userId, movieId]
  );
  return rows[0].cnt > 0;
}

async function create({ userId, movieId, bookingId, rating, reviewText }) {
  const [result] = await promisePool.query(
    `INSERT INTO reviews (user_id, movie_id, booking_id, rating, review_text)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, movieId, bookingId, rating, reviewText]
  );
  return findById(result.insertId);
}

// One confirmed booking the user has for a movie (used when the client
// submits a review without specifying a booking id).
async function earliestBookingForMovie(userId, movieId) {
  const [rows] = await promisePool.query(
    `SELECT b.booking_id
       FROM bookings b
       INNER JOIN shows s ON s.show_id = b.show_id
      WHERE b.user_id = ? AND s.movie_id = ?
        AND b.status IN ('CONFIRMED','COMPLETED')
      ORDER BY b.created_at
      LIMIT 1`,
    [userId, movieId]
  );
  return rows[0]?.booking_id || null;
}

async function findById(reviewId) {
  const [rows] = await promisePool.query(
    'SELECT * FROM reviews WHERE review_id = ? LIMIT 1',
    [reviewId]
  );
  return rows[0] || null;
}

async function listByUser(userId) {
  const [rows] = await promisePool.query(
    `SELECT r.*, m.title AS movie_title, m.poster_url
       FROM reviews r
       INNER JOIN movies m ON m.movie_id = r.movie_id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC`,
    [userId]
  );
  return rows;
}

async function listByMovie(movieId, { limit = 20, offset = 0 } = {}) {
  const [rows] = await promisePool.query(
    `SELECT r.*, u.name AS user_name
       FROM reviews r
       INNER JOIN users u ON u.user_id = r.user_id
      WHERE r.movie_id = ?
      ORDER BY r.created_at DESC
      LIMIT ? OFFSET ?`,
    [movieId, limit, offset]
  );
  return rows;
}

module.exports = { hasEligibleBooking, earliestBookingForMovie, create, findById, listByUser, listByMovie };