const movieRepository = require('../repositories/movie.repository');
const genreRepository = require('../repositories/genre.repository');
const theatreRepository = require('../repositories/theatre.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// GET /api/movies?status=&search=&genres=&languages=&minRating=&sort=&limit=&offset=
const listMovies = asyncHandler(async (req, res) => {
  const {
    status = 'NOW_SHOWING',
    search,
    genres,
    languages,
    minRating,
    sort,
    limit = 24,
    offset = 0,
  } = req.query;

  const genreList = genres ? String(genres).split(',').map((g) => g.trim()).filter(Boolean) : [];
  const languageList = languages ? String(languages).split(',').map((l) => l.trim()).filter(Boolean) : [];

  const [movies, total, allLanguages, allGenres] = await Promise.all([
    movieRepository.list({
      status: status === 'ALL' ? null : status,
      search,
      genres: genreList,
      languages: languageList,
      minRating,
      sort,
      limit: Number(limit),
      offset: Number(offset),
    }),
    movieRepository.count({ status: status === 'ALL' ? null : status, search }),
    movieRepository.languages(),
    genreRepository.listAll(),
  ]);

  apiSuccess(res, { movies, total, filters: { languages: allLanguages, genres: allGenres } });
});

// GET /api/movies/:id
const getMovie = asyncHandler(async (req, res) => {
  const movie = await movieRepository.detail(Number(req.params.id));
  if (!movie) throw new AppError('Movie not found', 404);
  apiSuccess(res, { movie });
});

// GET /api/movies/:id/theatres?date=&city=
const getMovieTheatres = asyncHandler(async (req, res) => {
  const movieId = Number(req.params.id);
  const { date = new Date().toISOString().slice(0, 10), city } = req.query;
  const theatres = await theatreRepository.findByMovieDate(movieId, date, city);
  apiSuccess(res, { theatres, date });
});

module.exports = { listMovies, getMovie, getMovieTheatres };