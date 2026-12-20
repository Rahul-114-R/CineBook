const { promisePool } = require('../config/db');

async function listByTheatre(theatreId) {
  const [rows] = await promisePool.query(
    `SELECT sc.*,
            (SELECT COUNT(*) FROM seats s2 WHERE s2.screen_id = sc.screen_id) AS seat_count
       FROM screens sc
      WHERE sc.theatre_id = ?
      ORDER BY sc.screen_id`,
    [theatreId]
  );
  return rows;
}

async function findById(screenId) {
  const [rows] = await promisePool.query(
    'SELECT * FROM screens WHERE screen_id = ? LIMIT 1',
    [screenId]
  );
  return rows[0] || null;
}

async function create({ theatreId, name, screenType = '2D', rowsCount = 10, colsCount = 12 }) {
  const [result] = await promisePool.query(
    `INSERT INTO screens (theatre_id, name, screen_type, rows_count, cols_count)
     VALUES (?, ?, ?, ?, ?)`,
    [theatreId, name, screenType, rowsCount, colsCount]
  );
  return findById(result.insertId);
}

async function update(screenId, fields) {
  const allowed = ['name', 'screen_type', 'rows_count', 'cols_count'];
  const sets = [];
  const vals = [];
  Object.keys(fields).forEach((k) => {
    if (allowed.includes(k) && fields[k] !== undefined) {
      sets.push(`\`${k}\` = ?`);
      vals.push(fields[k]);
    }
  });
  if (!sets.length) return findById(screenId);
  vals.push(screenId);
  await promisePool.query(`UPDATE screens SET ${sets.join(', ')} WHERE screen_id = ?`, vals);
  return findById(screenId);
}

module.exports = { listByTheatre, findById, create, update };