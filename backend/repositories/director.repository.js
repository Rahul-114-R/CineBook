const { promisePool } = require('../config/db');

async function listAll(search) {
  const vals = [];
  let sql = 'SELECT * FROM directors';
  if (search) {
    sql += ' WHERE name LIKE ?';
    vals.push(`%${search}%`);
  }
  sql += ' ORDER BY name LIMIT 200';
  const [rows] = await promisePool.query(sql, vals);
  return rows;
}

async function findById(directorId) {
  const [rows] = await promisePool.query(
    'SELECT * FROM directors WHERE director_id = ? LIMIT 1',
    [directorId]
  );
  return rows[0] || null;
}

async function findByName(name) {
  const [rows] = await promisePool.query(
    'SELECT * FROM directors WHERE name = ? LIMIT 1',
    [name]
  );
  return rows[0] || null;
}

async function create(name, profileUrl = null) {
  const [result] = await promisePool.query(
    'INSERT INTO directors (name, profile_url) VALUES (?, ?)',
    [name, profileUrl]
  );
  return findById(result.insertId);
}

async function ensureLinked(movieId, name) {
  let director = await findByName(name);
  if (!director) director = await create(name);
  await promisePool.query(
    'INSERT IGNORE INTO movie_directors (movie_id, director_id) VALUES (?, ?)',
    [movieId, director.director_id]
  );
  return director;
}

module.exports = { listAll, findById, findByName, create, ensureLinked };