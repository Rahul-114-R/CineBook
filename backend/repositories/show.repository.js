const { promisePool } = require('../config/db');

// Whether a new show would overlap an existing one on the same screen.
async function hasOverlap(screenId, showDate, startTime, endTime, excludeShowId = null) {
  const vals = [screenId, showDate, startTime, endTime];
  let exclude = '';
  if (excludeShowId) {
    exclude = ' AND show_id <> ?';
    vals.push(excludeShowId);
  }
  const [rows] = await promisePool.query(
    `SELECT COUNT(*) AS cnt FROM shows
      WHERE screen_id = ?
        AND show_date = ?
        AND status <> 'CANCELLED'
        AND start_time < ?
        AND end_time > ?${exclude}`,
    vals
  );
  return rows[0].cnt > 0;
}

async function create(show) {
  const [result] = await promisePool.query(
    `INSERT INTO shows (movie_id, screen_id, show_date, start_time, end_time, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      show.movie_id, show.screen_id, show.show_date, show.start_time,
      show.end_time, show.status || 'SCHEDULED',
    ]
  );
  return findById(result.insertId);
}

async function findById(showId) {
  const [rows] = await promisePool.query(
    `SELECT s.*, m.title AS movie_title, m.poster_url, m.certification,
            sc.name AS screen_name, sc.theatre_id, t.name AS theatre_name, t.city
       FROM shows s
       INNER JOIN movies m  ON m.movie_id   = s.movie_id
       INNER JOIN screens sc ON sc.screen_id = s.screen_id
       INNER JOIN theatres t ON t.theatre_id = sc.theatre_id
      WHERE s.show_id = ? LIMIT 1`,
    [showId]
  );
  return rows[0] || null;
}

// Shows for a movie+date+city (public booking flow).
async function listForMovie({ movieId, date, city }) {
  const where = ['s.movie_id = ?', 's.show_date = ?', 's.status <> ?', 't.is_active = 1'];
  const vals = [movieId, date, 'CANCELLED'];
  if (city) { where.push('t.city = ?'); vals.push(city); }
  const sql = `SELECT s.show_id, s.show_date, s.start_time, s.end_time, s.status,
                      sc.screen_id, sc.name AS screen_name, sc.screen_type,
                      t.theatre_id, t.name AS theatre_name, t.address, t.city
                 FROM shows s
                 INNER JOIN screens sc ON sc.screen_id = s.screen_id
                 INNER JOIN theatres t ON t.theatre_id = sc.theatre_id
                WHERE ${where.join(' AND ')}
                ORDER BY t.theatre_id, s.start_time`;
  const [rows] = await promisePool.query(sql, vals);
  return rows;
}

async function listByTheatreDate(theatreId, date) {
  const [rows] = await promisePool.query(
    `SELECT s.*, m.title AS movie_title, m.poster_url, m.duration_minutes,
            sc.name AS screen_name
       FROM shows s
       INNER JOIN movies m  ON m.movie_id = s.movie_id
       INNER JOIN screens sc ON sc.screen_id = s.screen_id
      WHERE sc.theatre_id = ? AND s.show_date = ?
      ORDER BY s.start_time`,
    [theatreId, date]
  );
  return rows;
}

async function list({ movieId, theatreId, date, status, limit = 100, offset = 0 } = {}) {
  const where = [];
  const vals = [];
  if (movieId) { where.push('s.movie_id = ?'); vals.push(movieId); }
  if (theatreId) { where.push('sc.theatre_id = ?'); vals.push(theatreId); }
  if (date) { where.push('s.show_date = ?'); vals.push(date); }
  if (status) { where.push('s.status = ?'); vals.push(status); }
  const sql = `SELECT s.*, m.title, sc.name AS screen_name, t.name AS theatre_name
                 FROM shows s
                 INNER JOIN movies m  ON m.movie_id = s.movie_id
                 INNER JOIN screens sc ON sc.screen_id = s.screen_id
                 INNER JOIN theatres t ON t.theatre_id = sc.theatre_id
                ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
                ORDER BY s.show_date, s.start_time
                LIMIT ? OFFSET ?`;
  const [rows] = await promisePool.query(sql, [...vals, limit, offset]);
  return rows;
}

async function update(showId, fields) {
  const allowed = ['movie_id', 'screen_id', 'show_date', 'start_time', 'end_time', 'status'];
  const sets = [];
  const vals = [];
  Object.keys(fields).forEach((k) => {
    if (allowed.includes(k) && fields[k] !== undefined) {
      sets.push(`\`${k}\` = ?`);
      vals.push(fields[k]);
    }
  });
  if (!sets.length) return findById(showId);
  sets.push('updated_at = NOW()');
  vals.push(showId);
  await promisePool.query(`UPDATE shows SET ${sets.join(', ')} WHERE show_id = ?`, vals);
  return findById(showId);
}

// Price overrides -------------------------------------------------------------

async function setShowPrices(showId, pricesByCategory) {
  await promisePool.query('DELETE FROM show_prices WHERE show_id = ?', [showId]);
  for (const [categoryId, price] of Object.entries(pricesByCategory)) {
    await promisePool.query(
      'INSERT IGNORE INTO show_prices (show_id, category_id, price) VALUES (?, ?, ?)',
      [showId, categoryId, price]
    );
  }
}

// Effective per-category price for a show (override or category base price).
async function getShowPrices(showId) {
  const [rows] = await promisePool.query(
    `SELECT sc.category_id, sc.name AS category_name,
            COALESCE(sp.price, sc.base_price) AS price
       FROM seat_categories sc
       LEFT JOIN show_prices sp ON sp.category_id = sc.category_id AND sp.show_id = ?
      ORDER BY sc.category_id`,
    [showId]
  );
  return rows;
}

module.exports = {
  hasOverlap,
  create,
  findById,
  listForMovie,
  listByTheatreDate,
  list,
  update,
  setShowPrices,
  getShowPrices,
};