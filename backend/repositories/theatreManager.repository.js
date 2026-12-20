const { promisePool } = require('../config/db');

// The theatre a manager user is assigned to.
async function findByUserId(userId) {
  const [rows] = await promisePool.query(
    `SELECT tm.theatre_manager_id, tm.user_id, tm.theatre_id,
            t.name AS theatre_name, t.city
       FROM theatre_managers tm
       INNER JOIN theatres t ON t.theatre_id = tm.theatre_id
      WHERE tm.user_id = ? LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
}

// Only managers assigned to this theatre.
async function listForTheatre(theatreId) {
  const [rows] = await promisePool.query(
    `SELECT tm.theatre_manager_id, tm.user_id, u.name, u.email, u.phone
       FROM theatre_managers tm
       INNER JOIN users u ON u.user_id = tm.user_id
      WHERE tm.theatre_id = ?`,
    [theatreId]
  );
  return rows;
}

async function assign(userId, theatreId, conn) {
  const db = conn && typeof conn.query === 'function' ? conn : promisePool;
  await db.query(
    'INSERT IGNORE INTO theatre_managers (user_id, theatre_id) VALUES (?, ?)',
    [userId, theatreId]
  );
}

module.exports = { findByUserId, listForTheatre, assign };