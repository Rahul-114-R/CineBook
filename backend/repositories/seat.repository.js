const { promisePool } = require('../config/db');

async function listCategories() {
  const [rows] = await promisePool.query(
    'SELECT * FROM seat_categories ORDER BY category_id'
  );
  return rows;
}

async function findCategoryById(categoryId) {
  const [rows] = await promisePool.query(
    'SELECT * FROM seat_categories WHERE category_id = ? LIMIT 1',
    [categoryId]
  );
  return rows[0] || null;
}

async function findCategoryByName(name) {
  const [rows] = await promisePool.query(
    'SELECT * FROM seat_categories WHERE name = ? LIMIT 1',
    [name]
  );
  return rows[0] || null;
}

async function listByScreen(screenId) {
  const [rows] = await promisePool.query(
    `SELECT s.seat_id, s.row_code, s.seat_number, s.category_id, s.is_active,
            sc.name AS category_name
       FROM seats s
       INNER JOIN seat_categories sc ON sc.category_id = s.category_id
      WHERE s.screen_id = ?
      ORDER BY s.row_code, s.seat_number`,
    [screenId]
  );
  return rows;
}

async function findById(seatId) {
  const [rows] = await promisePool.query(
    `SELECT s.*, sc.name AS category_name, sc.base_price
       FROM seats s
       INNER JOIN seat_categories sc ON sc.category_id = s.category_id
      WHERE s.seat_id = ? LIMIT 1`,
    [seatId]
  );
  return rows[0] || null;
}

// Bulk generate a standard seat grid for a screen.
async function generateGrid(screenId, rowsFrom = 1, rowsTo = 10, cols = 12, conn) {
  const db = conn && typeof conn.query === 'function' ? conn : promisePool;
  if (rowsTo > 26) rowsTo = 26;
  for (let r = rowsFrom; r <= rowsTo; r++) {
    const rowCode = String.fromCharCode(64 + r);
    const categoryName =
      r <= 5 ? 'Standard' : r <= 8 ? 'Premium' : r === 9 ? 'Recliner' : 'VIP';
    const [catRows] = await db.query(
      'SELECT category_id FROM seat_categories WHERE name = ? LIMIT 1',
      [categoryName]
    );
    if (!catRows.length) continue;
    const values = [];
    for (let c = 1; c <= cols; c++) {
      values.push([screenId, rowCode, c, catRows[0].category_id, 1]);
    }
    await db.query(
      'INSERT INTO seats (screen_id, row_code, seat_number, category_id, is_active) VALUES ?',
      [values]
    );
  }
  return listByScreen(screenId);
}

async function toggleActive(seatId, isActive) {
  await promisePool.query('UPDATE seats SET is_active = ? WHERE seat_id = ?', [isActive, seatId]);
  return findById(seatId);
}

module.exports = {
  listCategories,
  findCategoryById,
  findCategoryByName,
  listByScreen,
  findById,
  generateGrid,
  toggleActive,
};