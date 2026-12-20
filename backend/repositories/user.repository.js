const { promisePool } = require('../config/db');

async function create({ name, email, passwordHash, phone, role = 'USER' }) {
  const [result] = await promisePool.query(
    `INSERT INTO users (name, email, password_hash, phone, role)
     VALUES (?, ?, ?, ?, ?)`,
    [name, email, passwordHash, phone, role]
  );
  return findById(result.insertId);
}

async function findByEmail(email) {
  const [rows] = await promisePool.query(
    'SELECT * FROM users WHERE email = ? OR username = ? LIMIT 1',
    [email, email]
  );
  return rows[0] || null;
}

async function findById(userId) {
  const [rows] = await promisePool.query(
    `SELECT user_id, name, email, phone, role, status, profile_image,
            last_login, created_at, updated_at
       FROM users WHERE user_id = ? LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
}

async function update(userId, fields) {
  const allowed = ['name', 'phone', 'profile_image', 'status'];
  const sets = [];
  const vals = [];
  Object.keys(fields).forEach((k) => {
    if (allowed.includes(k) && fields[k] !== undefined) {
      sets.push(`\`${k}\` = ?`);
      vals.push(fields[k]);
    }
  });
  if (!sets.length) return findById(userId);
  sets.push('updated_at = NOW()');
  vals.push(userId);
  await promisePool.query(`UPDATE users SET ${sets.join(', ')} WHERE user_id = ?`, vals);
  return findById(userId);
}

async function updatePasswordHash(userId, passwordHash) {
  await promisePool.query(
    'UPDATE users SET password_hash = ?, updated_at = NOW() WHERE user_id = ?',
    [passwordHash, userId]
  );
}

async function updateLastLogin(userId) {
  await promisePool.query(
    'UPDATE users SET last_login = NOW() WHERE user_id = ?',
    [userId]
  );
}

async function list({ role, status, search, limit = 50, offset = 0 } = {}) {
  const where = [];
  const vals = [];
  if (role) { where.push('role = ?'); vals.push(role); }
  if (status) { where.push('status = ?'); vals.push(status); }
  if (search) { where.push('(name LIKE ? OR email LIKE ? OR username LIKE ?)'); vals.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  const sql = `SELECT user_id, name, username, email, phone, role, status, profile_image,
                      last_login, created_at
                 FROM users
                ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
                ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  const [rows] = await promisePool.query(sql, [...vals, limit, offset]);
  return rows;
}

async function countAll() {
  const [rows] = await promisePool.query('SELECT COUNT(*) AS total FROM users');
  return rows[0].total;
}

module.exports = {
  create,
  findByEmail,
  findById,
  update,
  updatePasswordHash,
  updateLastLogin,
  list,
  countAll,
};