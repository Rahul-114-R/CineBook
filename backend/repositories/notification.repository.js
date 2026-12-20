const { promisePool } = require('../config/db');

async function listForUser(userId, { unreadOnly = false, limit = 30, offset = 0 } = {}) {
  const vals = [userId];
  let sql = `SELECT * FROM notifications WHERE user_id = ?`;
  if (unreadOnly) {
    sql += ' AND is_read = 0';
  }
  sql += ' ORDER BY created_at DESC, notification_id DESC LIMIT ? OFFSET ?';
  const [rows] = await promisePool.query(sql, [...vals, limit, offset]);
  return rows;
}

async function unreadCount(userId) {
  const [rows] = await promisePool.query(
    'SELECT COUNT(*) AS total FROM notifications WHERE user_id = ? AND is_read = 0',
    [userId]
  );
  return rows[0].total;
}

async function markRead(userId, notificationId) {
  await promisePool.query(
    'UPDATE notifications SET is_read = 1 WHERE user_id = ? AND notification_id = ?',
    [userId, notificationId]
  );
}

async function markAllRead(userId) {
  await promisePool.query(
    'UPDATE notifications SET is_read = 1 WHERE user_id = ?',
    [userId]
  );
}

async function create(userId, { type, title, message }) {
  const [result] = await promisePool.query(
    'INSERT INTO notifications (user_id, type, title, message) VALUES (?, ?, ?, ?)',
    [userId, type, title, message]
  );
  const [rows] = await promisePool.query(
    'SELECT * FROM notifications WHERE notification_id = ? LIMIT 1',
    [result.insertId]
  );
  return rows[0] || null;
}

module.exports = { listForUser, unreadCount, markRead, markAllRead, create };