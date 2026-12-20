const { promisePool } = require('../config/db');

async function findById(paymentId) {
  const [rows] = await promisePool.query(
    'SELECT * FROM payments WHERE payment_id = ? LIMIT 1',
    [paymentId]
  );
  return rows[0] || null;
}

async function record({ bookingId, userId, amount, method, status, transactionId }) {
  const [result] = await promisePool.query(
    `INSERT INTO payments (booking_id, user_id, amount, method, status, transaction_id, paid_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [bookingId, userId, amount, method, status, transactionId,
     status === 'SUCCESS' ? new Date() : null]
  );
  return findById(result.insertId);
}

async function createPending({ bookingId, userId, amount, method, transactionId }) {
  return record({
    bookingId, userId, amount, method,
    status: 'PENDING', transactionId,
  });
}

// Simulated gateway: instantly "succeeds" a pending payment (or fails it).
async function finalizeSimulated(paymentId, shouldSucceed = true) {
  if (shouldSucceed) {
    await promisePool.query(
      `UPDATE payments SET status = 'SUCCESS', paid_at = NOW()
        WHERE payment_id = ? AND status = 'PENDING'`,
      [paymentId]
    );
  } else {
    await promisePool.query(
      `UPDATE payments SET status = 'FAILED'
        WHERE payment_id = ? AND status = 'PENDING'`,
      [paymentId]
    );
  }
  return findById(paymentId);
}

async function listByUser(userId, { limit = 50, offset = 0 } = {}) {
  const [rows] = await promisePool.query(
    `SELECT p.*, b.booking_code, m.title AS movie_title
       FROM payments p
       INNER JOIN bookings b ON b.booking_id = p.booking_id
       INNER JOIN shows s    ON s.show_id    = b.show_id
       INNER JOIN movies m   ON m.movie_id   = s.movie_id
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  );
  return rows;
}

module.exports = {
  findById,
  record,
  createPending,
  finalizeSimulated,
  listByUser,
};