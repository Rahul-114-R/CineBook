const { promisePool } = require('../config/db');

// Fetch one movie plus its genres (via LEFT JOIN + GROUP_CONCAT).
async function findById(movieId) {
  const [rows] = await promisePool.query(
    `SELECT m.*,
            GROUP_CONCAT(DISTINCT g.name ORDER BY g.name SEPARATOR ', ') AS genres
       FROM movies m
       LEFT JOIN movie_genres mg ON mg.movie_id = m.movie_id
       LEFT JOIN genres g        ON g.genre_id = mg.genre_id
      WHERE m.movie_id = ?
      GROUP BY m.movie_id
      LIMIT 1`,
    [movieId]
  );
  return rows[0] || null;
}

async function detail(movieId) {
  const movie = await findById(movieId);
  if (!movie) return null;

  const [cast] = await promisePool.query(
    `SELECT a.actor_id, a.name, a.profile_url, ma.character_name
       FROM movie_actors ma
       INNER JOIN actors a ON a.actor_id = ma.actor_id
      WHERE ma.movie_id = ?
      ORDER BY a.name`,
    [movieId]
  );

  const [directors] = await promisePool.query(
    `SELECT d.director_id, d.name, d.profile_url
       FROM movie_directors md
       INNER JOIN directors d ON d.director_id = md.director_id
      WHERE md.movie_id = ?`,
    [movieId]
  );

  const [reviews] = await promisePool.query(
    `SELECT r.review_id, r.rating, r.review_text, r.created_at,
            u.name AS user_name
       FROM reviews r
       INNER JOIN users u ON u.user_id = r.user_id
      WHERE r.movie_id = ?
      ORDER BY r.created_at DESC
      LIMIT 20`,
    [movieId]
  );

  return { ...movie, cast, directors, reviews };
}

// List + search + filter movies.
async function list({ status, search, genres, languages, minRating, limit = 24, offset = 0, sort = 'release_date' }) {
  const where = [];
  const vals = [];

  if (status) {
    where.push('m.release_status = ?');
    vals.push(status);
  }
  if (search) {
    where.push('(m.title LIKE ? OR m.language LIKE ?)');
    vals.push(`%${search}%`, `%${search}%`);
  }
  if (languages && languages.length) {
    where.push('m.language IN (?)');
    vals.push(languages);
  }
  if (minRating) {
    where.push('m.rating >= ?');
    vals.push(Number(minRating));
  }
  if (genres && genres.length) {
    // subquery: movie must match every requested genre
    const placeholders = genres.map(() => '?').join(', ');
    where.push(`m.movie_id IN (
      SELECT mg.movie_id FROM movie_genres mg
      INNER JOIN genres g ON g.genre_id = mg.genre_id
      WHERE g.name IN (${placeholders})
      GROUP BY mg.movie_id
      HAVING COUNT(DISTINCT g.genre_id) = ${genres.length}
    )`);
    vals.push(...genres);
  }

  const orderMap = {
    release_date: 'm.release_date DESC',
    rating: 'm.rating DESC',
    title: 'm.title ASC',
  };
  const orderBy = orderMap[sort] || 'm.release_date DESC';

  const sql = `SELECT m.*,
                      GROUP_CONCAT(DISTINCT g.name ORDER BY g.name SEPARATOR ', ') AS genres
                 FROM movies m
                 LEFT JOIN movie_genres mg ON mg.movie_id = m.movie_id
                 LEFT JOIN genres g        ON g.genre_id = mg.genre_id
                ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
                GROUP BY m.movie_id
                ORDER BY ${orderBy}
                LIMIT ? OFFSET ?`;

  const [rows] = await promisePool.query(sql, [...vals, limit, offset]);
  return rows;
}

async function count({ status, search } = {}) {
  const where = [];
  const vals = [];
  if (status) { where.push('release_status = ?'); vals.push(status); }
  if (search) { where.push('title LIKE ?'); vals.push(`%${search}%`); }
  const sql = `SELECT COUNT(*) AS total FROM movies
                ${where.length ? 'WHERE ' + where.join(' AND ') : ''}`;
  const [rows] = await promisePool.query(sql, vals);
  return rows[0].total;
}

async function languages() {
  const [rows] = await promisePool.query(
    'SELECT DISTINCT language FROM movies WHERE release_status = "NOW_SHOWING" ORDER BY language'
  );
  return rows.map((r) => r.language);
}

async function create(movie) {
  const [result] = await promisePool.query(
    `INSERT INTO movies (title, description, poster_url, backdrop_url, trailer_url,
                         language, certification, duration_minutes, release_date,
                         release_status, rating)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      movie.title, movie.description, movie.poster_url, movie.backdrop_url,
      movie.trailer_url, movie.language, movie.certification,
      movie.duration_minutes, movie.release_date, movie.release_status || 'NOW_SHOWING',
      movie.rating || 0,
    ]
  );
  return findById(result.insertId);
}

async function update(movieId, movie) {
  const allowed = [
    'title', 'description', 'poster_url', 'backdrop_url', 'trailer_url', 'language',
    'certification', 'duration_minutes', 'release_date', 'release_status', 'rating',
  ];
  const sets = [];
  const vals = [];
  Object.keys(movie).forEach((k) => {
    if (allowed.includes(k) && movie[k] !== undefined) {
      sets.push(`\`${k}\` = ?`);
      vals.push(movie[k]);
    }
  });
  if (!sets.length) return findById(movieId);
  sets.push('updated_at = NOW()');
  vals.push(movieId);
  await promisePool.query(`UPDATE movies SET ${sets.join(', ')} WHERE movie_id = ?`, vals);
  return findById(movieId);
}

// Soft-hide a movie without deleting history:
async function setReleaseStatus(movieId, status) {
  await promisePool.query(
    'UPDATE movies SET release_status = ?, updated_at = NOW() WHERE movie_id = ?',
    [status, movieId]
  );
  return findById(movieId);
}

// Replace genre / actor / director links (delete + re-insert in one call each).
async function setGenres(movieId, genreIds) {
  await promisePool.query('DELETE FROM movie_genres WHERE movie_id = ?', [movieId]);
  for (const id of genreIds) {
    await promisePool.query(
      'INSERT IGNORE INTO movie_genres (movie_id, genre_id) VALUES (?, ?)',
      [movieId, id]
    );
  }
}

async function setActors(movieId, actors) {
  await promisePool.query('DELETE FROM movie_actors WHERE movie_id = ?', [movieId]);
  for (const { name, characterName } of actors) {
    let [rows] = await promisePool.query('SELECT actor_id FROM actors WHERE name = ? LIMIT 1', [name]);
    let actorId = rows[0]?.actor_id;
    if (!actorId) {
      const [r] = await promisePool.query('INSERT INTO actors (name) VALUES (?)', [name]);
      actorId = r.insertId;
    }
    await promisePool.query(
      'INSERT IGNORE INTO movie_actors (movie_id, actor_id, character_name) VALUES (?, ?, ?)',
      [movieId, actorId, characterName]
    );
  }
}

async function setDirectors(movieId, names) {
  await promisePool.query('DELETE FROM movie_directors WHERE movie_id = ?', [movieId]);
  for (const name of names) {
    let [rows] = await promisePool.query('SELECT director_id FROM directors WHERE name = ? LIMIT 1', [name]);
    let directorId = rows[0]?.director_id;
    if (!directorId) {
      const [r] = await promisePool.query('INSERT INTO directors (name) VALUES (?)', [name]);
      directorId = r.insertId;
    }
    await promisePool.query(
      'INSERT IGNORE INTO movie_directors (movie_id, director_id) VALUES (?, ?)',
      [movieId, directorId]
    );
  }
}

module.exports = {
  findById,
  detail,
  list,
  count,
  languages,
  create,
  update,
  setReleaseStatus,
  setGenres,
  setActors,
  setDirectors,
};