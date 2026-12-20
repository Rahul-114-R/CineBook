const { promisePool } = require('../config/db');

async function listFavoriteMovies(userId) {
  const [rows] = await promisePool.query(
    `SELECT fm.movie_id, fm.created_at, m.title, m.poster_url, m.release_status, m.rating
       FROM favorite_movies fm
       INNER JOIN movies m ON m.movie_id = fm.movie_id
      WHERE fm.user_id = ?
      ORDER BY fm.created_at DESC`,
    [userId]
  );
  return rows;
}

async function toggleMovie(userId, movieId) {
  const [result] = await promisePool.query(
    `DELETE FROM favorite_movies WHERE user_id = ? AND movie_id = ?`,
    [userId, movieId]
  );
  if (result.affectedRows > 0) return { favorited: false, movieId };

  await promisePool.query(
    'INSERT IGNORE INTO favorite_movies (user_id, movie_id) VALUES (?, ?)',
    [userId, movieId]
  );
  return { favorited: true, movieId };
}

async function listFavoriteTheatres(userId) {
  const [rows] = await promisePool.query(
    `SELECT ft.theatre_id, ft.created_at, t.name, t.city, t.address, t.rating
       FROM favorite_theatres ft
       INNER JOIN theatres t ON t.theatre_id = ft.theatre_id
      WHERE ft.user_id = ?
      ORDER BY ft.created_at DESC`,
    [userId]
  );
  return rows;
}

async function toggleTheatre(userId, theatreId) {
  const [result] = await promisePool.query(
    'DELETE FROM favorite_theatres WHERE user_id = ? AND theatre_id = ?',
    [userId, theatreId]
  );
  if (result.affectedRows > 0) return { favorited: false, theatreId };

  await promisePool.query(
    'INSERT IGNORE INTO favorite_theatres (user_id, theatre_id) VALUES (?, ?)',
    [userId, theatreId]
  );
  return { favorited: true, theatreId };
}

module.exports = {
  listFavoriteMovies,
  toggleMovie,
  listFavoriteTheatres,
  toggleTheatre,
};