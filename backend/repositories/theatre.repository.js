const { promisePool } = require('../config/db');

async function list({ city, minRating, search, limit = 50, offset = 0 } = {}) {
  const where = [];
  const vals = [];
  if (city) { where.push('t.city = ?'); vals.push(city); }
  if (minRating) { where.push('t.rating >= ?'); vals.push(Number(minRating)); }
  if (search) { where.push('t.name LIKE ?'); vals.push(`%${search}%`); }
  where.push('t.is_active = 1');

  const sql = `SELECT t.*,
                 (SELECT GROUP_CONCAT(DISTINCT sc.name ORDER BY sc.name)
                    FROM screens sc WHERE sc.theatre_id = t.theatre_id) AS screens,
                 (SELECT COUNT(*) FROM screens sc WHERE sc.theatre_id = t.theatre_id) AS screen_count
                FROM theatres t
               WHERE ${where.join(' AND ')}
               ORDER BY t.rating DESC
               LIMIT ? OFFSET ?`;
  const [rows] = await promisePool.query(sql, [...vals, limit, offset]);
  return rows;
}

async function listCities() {
  const [rows] = await promisePool.query(
    'SELECT DISTINCT city FROM theatres WHERE is_active = 1 ORDER BY city'
  );
  return rows.map((r) => r.city);
}

async function findById(theatreId) {
  const [rows] = await promisePool.query(
    'SELECT * FROM theatres WHERE theatre_id = ? LIMIT 1',
    [theatreId]
  );
  return rows[0] || null;
}

async function detail(theatreId) {
  const theatre = await findById(theatreId);
  if (!theatre) return null;

  const [screens] = await promisePool.query(
    `SELECT sc.screen_id, sc.name, sc.screen_type, sc.rows_count, sc.cols_count
       FROM screens sc WHERE sc.theatre_id = ?
       ORDER BY sc.screen_id`,
    [theatreId]
  );
  return { ...theatre, screens };
}

// Theatre that screens a given movie on a given date.
async function findByMovieDate(movieId, date, city) {
  const where = ['t.is_active = 1', 's.movie_id = ?', 's.show_date = ?'];
  const vals = [movieId, date];
  if (city) { where.push('t.city = ?'); vals.push(city); }
  const sql = `SELECT DISTINCT t.*
                 FROM theatres t
                 INNER JOIN screens sc ON sc.theatre_id = t.theatre_id
                 INNER JOIN shows s    ON s.screen_id    = sc.screen_id
                WHERE ${where.join(' AND ')}
                ORDER BY t.rating DESC`;
  const [rows] = await promisePool.query(sql, vals);
  return rows;
}

async function create(theatre) {
  const [result] = await promisePool.query(
    `INSERT INTO theatres (name, city, address, rating, contact, description)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [theatre.name, theatre.city, theatre.address, theatre.rating || 0,
     theatre.contact || null, theatre.description || null]
  );
  return findById(result.insertId);
}

async function update(theatreId, theatre) {
  const allowed = ['name', 'city', 'address', 'rating', 'contact', 'description', 'is_active'];
  const sets = [];
  const vals = [];
  Object.keys(theatre).forEach((k) => {
    if (allowed.includes(k) && theatre[k] !== undefined) {
      sets.push(`\`${k}\` = ?`);
      vals.push(theatre[k]);
    }
  });
  if (!sets.length) return findById(theatreId);
  sets.push('updated_at = NOW()');
  vals.push(theatreId);
  await promisePool.query(`UPDATE theatres SET ${sets.join(', ')} WHERE theatre_id = ?`, vals);
  return findById(theatreId);
}

module.exports = {
  list,
  listCities,
  findById,
  detail,
  findByMovieDate,
  create,
  update,
};