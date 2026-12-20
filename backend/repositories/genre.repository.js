const { promisePool } = require('../config/db');

async function listAll() {
  const [rows] = await promisePool.query('SELECT * FROM genres ORDER BY name');
  return rows;
}

async function findById(genreId) {
  const [rows] = await promisePool.query(
    'SELECT * FROM genres WHERE genre_id = ? LIMIT 1',
    [genreId]
  );
  return rows[0] || null;
}

async function findByName(name) {
  const [rows] = await promisePool.query(
    'SELECT * FROM genres WHERE name = ? LIMIT 1',
    [name]
  );
  return rows[0] || null;
}

async function create(name) {
  const [result] = await promisePool.query('INSERT INTO genres (name) VALUES (?)', [name]);
  return findById(result.insertId);
}

async function update(genreId, name) {
  await promisePool.query('UPDATE genres SET name = ? WHERE genre_id = ?', [name, genreId]);
  return findById(genreId);
}

async function remove(genreId) {
  await promisePool.query('DELETE FROM genres WHERE genre_id = ?', [genreId]);
}

module.exports = { listAll, findById, findByName, create, update, remove };