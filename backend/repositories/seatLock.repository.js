const { promisePool } = require('../config/db');

// Remove stale locks first, then acquire a hold on the given seats.
async function acquire({ showId, seatIds, sessionId, userId = null, minutes = 8 }) {
  const db = promisePool;
  await db.query(
    'DELETE FROM seat_locks WHERE expires_at <= NOW()'
  );
  await db.query(
    'DELETE FROM seat_locks WHERE show_id = ? AND session_id = ?',
    [showId, sessionId]
  );

  const values = seatIds.map((seatId) => [
    showId, seatId, sessionId, userId,
    new Date(),
    new Date(Date.now() + minutes * 60 * 1000),
  ]);

  // INSERT IGNORE: a seat already locked by someone else is skipped silently,
  // and the caller learns which seats are still free from the availability query.
  const [result] = await db.query(
    `INSERT IGNORE INTO seat_locks (show_id, seat_id, session_id, user_id, locked_at, expires_at)
     VALUES ?`,
    [values]
  );
  return result.affectedRows;
}

// Release locks belonging to a session (user left the seat map, cancelled, etc.).
async function release({ showId, sessionId, seatIds }) {
  let sql = 'DELETE FROM seat_locks WHERE show_id = ? AND session_id = ?';
  const vals = [showId, sessionId];
  if (seatIds && seatIds.length) {
    sql += ' AND seat_id IN (?)';
    vals.push(seatIds);
  }
  const [result] = await promisePool.query(sql, vals);
  return result.affectedRows;
}

// Locks owned exclusively by this session (used to know what a user can book).
async function ownedBy({ showId, sessionId }) {
  const [rows] = await promisePool.query(
    `SELECT sl.seat_id
       FROM seat_locks sl
      WHERE sl.show_id = ? AND sl.session_id = ? AND sl.expires_at > NOW()`,
    [showId, sessionId]
  );
  return rows.map((r) => r.seat_id);
}

// Availability map for a show: available | locked | booked with prices.
async function availability(showId) {
  const [rows] = await promisePool.query(
    `SELECT s.seat_id, s.row_code, s.seat_number, s.category_id,
            sc.name AS category_name,
            COALESCE(sp.price, sc.base_price) AS price,
            CASE
              WHEN bs.booking_seat_id IS NOT NULL THEN 'booked'
              WHEN sl.lock_id IS NOT NULL       THEN 'locked'
              ELSE 'available'
            END AS status
       FROM seats s
       INNER JOIN seat_categories sc ON sc.category_id = s.category_id
       LEFT JOIN show_prices sp     ON sp.show_id = ? AND sp.category_id = s.category_id
       LEFT JOIN booking_seats bs   ON bs.show_id = ? AND bs.seat_id = s.seat_id
       LEFT JOIN seat_locks sl      ON sl.show_id = ? AND sl.seat_id = s.seat_id
                                    AND sl.expires_at > NOW()
     INNER JOIN (SELECT screen_id FROM shows WHERE show_id = ?) sh ON sh.screen_id = s.screen_id
      WHERE s.is_active = 1
      ORDER BY s.row_code, s.seat_number`,
    [showId, showId, showId, showId]
  );
  return rows;
}

module.exports = { acquire, release, ownedBy, availability };