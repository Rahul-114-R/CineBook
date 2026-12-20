const { promisePool } = require('../config/db');
const movieRepository = require('../repositories/movie.repository');
const genreRepository = require('../repositories/genre.repository');
const actorRepository = require('../repositories/actor.repository');
const directorRepository = require('../repositories/director.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// Accept genre input as an array of ids OR a comma-separated string of names;
// resolve names to ids, auto-creating missing genres.
async function resolveGenreIds(genres) {
  const names = (Array.isArray(genres) ? genres : String(genres || '').split(','))
    .map((g) => String(g).trim())
    .filter(Boolean);
  const ids = [];
  for (const name of names) {
    if (/^\d+$/.test(name)) { ids.push(Number(name)); continue; }
    let [rows] = await promisePool.query('SELECT genre_id FROM genres WHERE name = ? LIMIT 1', [name]);
    let id = rows[0]?.genre_id;
    if (!id) {
      const [r] = await promisePool.query('INSERT INTO genres (name) VALUES (?)', [name]);
      id = r.insertId;
    }
    ids.push(id);
  }
  return ids;
}

// ---- Movies -----------------------------------------------------------------

// GET /api/admin/movies - all movies (admin management view), with search.
const listAllMovies = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const movies = await movieRepository.list({
    status: status || null,
    search,
    limit: Number(req.query.limit || 100),
    offset: Number(req.query.offset || 0),
    sort: 'release_date',
  });
  apiSuccess(res, { movies });
});

// POST /api/admin/movies
const createMovie = asyncHandler(async (req, res) => {
  const movie = await movieRepository.create(req.body);
  if (req.body.genres) {
    await movieRepository.setGenres(movie.movie_id, await resolveGenreIds(req.body.genres));
  }
  if (Array.isArray(req.body.actors)) {
    await movieRepository.setActors(movie.movie_id, req.body.actors);
  }
  if (Array.isArray(req.body.directors_names)) {
    await movieRepository.setDirectors(movie.movie_id, req.body.directors_names);
  }
  const full = await movieRepository.detail(movie.movie_id);
  apiSuccess(res, { movie: full }, 'Movie created', 201);
});

// PUT /api/admin/movies/:id
const updateMovie = asyncHandler(async (req, res) => {
  const movie = await movieRepository.update(Number(req.params.id), req.body);
  if (!movie) throw new AppError('Movie not found', 404);
  if (req.body.genres) {
    await movieRepository.setGenres(movie.movie_id, await resolveGenreIds(req.body.genres));
  }
  if (Array.isArray(req.body.actors)) {
    await movieRepository.setActors(movie.movie_id, req.body.actors);
  }
  if (Array.isArray(req.body.directors_names)) {
    await movieRepository.setDirectors(movie.movie_id, req.body.directors_names);
  }
  apiSuccess(res, { movie: await movieRepository.detail(movie.movie_id) }, 'Movie updated');
});

// PATCH /api/admin/movies/:id/status
const setMovieStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['NOW_SHOWING', 'COMING_SOON', 'ARCHIVED'].includes(status)) {
    throw new AppError('Invalid status', 400);
  }
  const movie = await movieRepository.setReleaseStatus(Number(req.params.id), status);
  if (!movie) throw new AppError('Movie not found', 404);
  apiSuccess(res, { movie }, 'Movie status updated');
});

// ---- Genres ----------------------------------------------------------------

const listGenres = asyncHandler(async (req, res) => {
  apiSuccess(res, { genres: await genreRepository.listAll() });
});

const createGenre = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) throw new AppError('Genre name is required', 400);
  const existing = await genreRepository.findByName(name);
  if (existing) throw new AppError('Genre already exists', 409);
  apiSuccess(res, { genre: await genreRepository.create(name) }, 'Genre created', 201);
});

const updateGenre = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) throw new AppError('Genre name is required', 400);
  const genre = await genreRepository.update(Number(req.params.id), name);
  apiSuccess(res, { genre }, 'Genre updated');
});

const deleteGenre = asyncHandler(async (req, res) => {
  await genreRepository.remove(Number(req.params.id));
  apiSuccess(res, {}, 'Genre deleted');
});

// ---- Actors ----------------------------------------------------------------

const listActors = asyncHandler(async (req, res) => {
  apiSuccess(res, { actors: await actorRepository.listAll(req.query.search) });
});

const createActor = asyncHandler(async (req, res) => {
  const { name, profile_url } = req.body;
  if (!name) throw new AppError('Actor name is required', 400);
  const existing = await actorRepository.findByName(name);
  if (existing) throw new AppError('Actor already exists', 409);
  apiSuccess(res, { actor: await actorRepository.create(name, profile_url) }, 'Actor created', 201);
});

// ---- Directors -------------------------------------------------------------

const listDirectors = asyncHandler(async (req, res) => {
  apiSuccess(res, { directors: await directorRepository.listAll(req.query.search) });
});

const createDirector = asyncHandler(async (req, res) => {
  const { name, profile_url } = req.body;
  if (!name) throw new AppError('Director name is required', 400);
  const existing = await directorRepository.findByName(name);
  if (existing) throw new AppError('Director already exists', 409);
  apiSuccess(res, { director: await directorRepository.create(name, profile_url) }, 'Director created', 201);
});

module.exports = {
  listAllMovies,
  createMovie,
  updateMovie,
  setMovieStatus,
  listGenres,
  createGenre,
  updateGenre,
  deleteGenre,
  listActors,
  createActor,
  listDirectors,
  createDirector,
};