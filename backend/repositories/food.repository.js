const { promisePool } = require('../config/db');

async function listCategories() {
  const [rows] = await promisePool.query(
    'SELECT * FROM food_categories ORDER BY name'
  );
  return rows;
}

async function listItems({ categoryId } = {}) {
  const vals = [];
  let sql = `SELECT fi.*, fc.name AS category_name
               FROM food_items fi
               INNER JOIN food_categories fc ON fc.food_category_id = fi.food_category_id
              WHERE fi.is_available = 1`;
  if (categoryId) {
    sql += ' AND fi.food_category_id = ?';
    vals.push(categoryId);
  }
  sql += ' ORDER BY fc.name, fi.name';
  const [rows] = await promisePool.query(sql, vals);
  return rows;
}

async function findById(foodItemId) {
  const [rows] = await promisePool.query(
    'SELECT * FROM food_items WHERE food_item_id = ? LIMIT 1',
    [foodItemId]
  );
  return rows[0] || null;
}

module.exports = { listCategories, listItems, findById };