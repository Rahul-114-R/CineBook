const { promisePool } = require('../config/db');

async function listAll(search) {
  const vals = [];
  let sql = 'SELECT * FROM actors';
  if (search) {
    sql += ' WHERE name LIKE ?';
    vals.push(`%${search}%`);
  }
  sql += ' ORDER BY name LIMIT 200';
  const [rows] = await promisePool.query(sql, vals);
  return rows;
}

async function findById(actorId) {
  const [rows] = await promisePool.query(
    'SELECT * FROM actors WHERE actor_id = ? LIMIT 1',
    [actorId]
  );
  return rows[0] || null;
}

async function findByName(name) {
  const [rows] = await promisePool.query(
    'SELECT * FROM actors WHERE name = ? LIMIT 1',
    [name]
  );
  return rows[0] || null;
}

async function create(name, profileUrl = null) {
  const [result] = await promisePool.query(
    'INSERT INTO actors (name, profile_url) VALUES (?, ?)',
    [name, profileUrl]
  );
  return findById(result.insertId);
}

// Insert actor if new, then link to movie with character name.
async function ensureLinked(movieId, { name, characterName }) {
  let actor = await findByName(name);
  if (!actor) actor = await create(name);
  await promisePool.query(
    `INSERT IGNORE INTO movie_actors (movie_id, actor_id, character_name)
     VALUES (?, ?, ?)`,
    [movieId, actor.actor_id, characterName]
  );
  return actor;
}

module.exports = { listAll, findById, findByName, create, ensureLinked };