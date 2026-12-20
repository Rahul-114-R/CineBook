const { promisePool } = require('../config/db');

async function findById(bookingId) {
  const [rows] = await promisePool.query(
    `SELECT b.*, s.show_date, s.start_time, s.end_time,
            m.movie_id, m.title AS movie_title, m.poster_url,
            sc.screen_id, sc.name AS screen_name,
            t.theatre_id, t.name AS theatre_name, t.city, t.address
       FROM bookings b
       INNER JOIN shows s  ON s.show_id  = b.show_id
       INNER JOIN movies m ON m.movie_id = s.movie_id
       INNER JOIN screens sc ON sc.screen_id = s.screen_id
       INNER JOIN theatres t ON t.theatre_id = sc.theatre_id
      WHERE b.booking_id = ? LIMIT 1`,
    [bookingId]
  );
  return rows[0] || null;
}

async function seatsFor(bookingId) {
  const [rows] = await promisePool.query(
    `SELECT bs.seat_id, bs.seat_price, bs.category_id,
            s.row_code, s.seat_number, sc.name AS category_name
       FROM booking_seats bs
       INNER JOIN seats s            ON s.seat_id  = bs.seat_id
       INNER JOIN seat_categories sc ON sc.category_id = bs.category_id
      WHERE bs.booking_id = ?
      ORDER BY s.row_code, s.seat_number`,
    [bookingId]
  );
  return rows;
}

async function foodFor(bookingId) {
  const [rows] = await promisePool.query(
    `SELECT fi.name, oi.quantity, oi.price
       FROM food_orders fo
       INNER JOIN food_order_items oi ON oi.food_order_id = fo.food_order_id
       INNER JOIN food_items fi       ON fi.food_item_id  = oi.food_item_id
      WHERE fo.booking_id = ?`,
    [bookingId]
  );
  return rows;
}

async function paymentFor(bookingId) {
  const [rows] = await promisePool.query(
    'SELECT * FROM payments WHERE booking_id = ? ORDER BY payment_id DESC LIMIT 1',
    [bookingId]
  );
  return rows[0] || null;
}

async function listByUser(userId, { status, limit = 20, offset = 0 } = {}) {
  const where = ['b.user_id = ?'];
  const vals = [userId];
  if (status && status !== 'ALL') {
    where.push('b.status = ?');
    vals.push(status);
  }
  const sql = `SELECT b.booking_id, b.booking_code, b.status, b.total_amount, b.created_at,
                      s.show_date, s.start_time,
                      m.title AS movie_title, m.poster_url,
                      sc.name AS screen_name, t.name AS theatre_name, t.city,
                      (SELECT COUNT(*) FROM booking_seats bs WHERE bs.booking_id = b.booking_id) AS seat_count
                 FROM bookings b
                 INNER JOIN shows s  ON s.show_id  = b.show_id
                 INNER JOIN movies m ON m.movie_id = s.movie_id
                 INNER JOIN screens sc ON sc.screen_id = s.screen_id
                 INNER JOIN theatres t ON t.theatre_id = sc.theatre_id
                WHERE ${where.join(' AND ')}
                ORDER BY b.created_at DESC
                LIMIT ? OFFSET ?`;
  const [rows] = await promisePool.query(sql, [...vals, limit, offset]);
  return rows;
}

async function countByUser(userId) {
  const [rows] = await promisePool.query(
    'SELECT COUNT(*) AS total FROM bookings WHERE user_id = ?',
    [userId]
  );
  return rows[0].total;
}

async function listAll({ status, limit = 50, offset = 0 } = {}) {
  const where = [];
  const vals = [];
  if (status) { where.push('b.status = ?'); vals.push(status); }
  const sql = `SELECT b.booking_id, b.booking_code, b.status, b.total_amount, b.created_at,
                      u.name AS user_name, u.email AS user_email,
                      m.title AS movie_title, t.name AS theatre_name, t.city,
                      s.show_date, s.start_time
                 FROM bookings b
                 INNER JOIN users u  ON u.user_id = b.user_id
                 INNER JOIN shows s  ON s.show_id = b.show_id
                 INNER JOIN movies m ON m.movie_id = s.movie_id
                 INNER JOIN screens sc ON sc.screen_id = s.screen_id
                 INNER JOIN theatres t ON t.theatre_id = sc.theatre_id
                ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
                ORDER BY b.created_at DESC
                LIMIT ? OFFSET ?`;
  const [rows] = await promisePool.query(sql, [...vals, limit, offset]);
  return rows;
}

// Run the atomic booking stored procedure on the provided transaction
// connection, then read back its OUT parameters.
async function createViaProcedure(
  conn,
  { userId, showId, seatIds, foodItemsJson, couponCode, paymentMethod, transactionId, sessionId }
) {
  await conn.query(
    `CALL sp_create_booking(?, ?, ?, ?, ?, ?, ?, ?,
                            @p_booking_id, @p_ticket, @p_food, @p_discount,
                            @p_conv, @p_tax, @p_total)`,
    [
      userId,
      showId,
      seatIds.join(','),
      foodItemsJson || '[]',
      couponCode || null,
      paymentMethod,
      transactionId,
      sessionId,
    ]
  );
  const [rows] = await conn.query(
    `SELECT @p_booking_id AS bookingId, @p_ticket AS ticketSubtotal,
            @p_food AS foodSubtotal, @p_discount AS discountAmount,
            @p_conv AS convenienceFee, @p_tax AS taxAmount, @p_total AS totalAmount`
  );
  return rows[0];
}

async function updateStatus(bookingId, status, conn) {
  const db = conn && typeof conn.query === 'function' ? conn : promisePool;
  await db.query('UPDATE bookings SET status = ? WHERE booking_id = ?', [status, bookingId]);
}

module.exports = {
  findById,
  seatsFor,
  foodFor,
  paymentFor,
  listByUser,
  countByUser,
  listAll,
  createViaProcedure,
};