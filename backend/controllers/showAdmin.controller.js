const showRepository = require('../repositories/show.repository');
const movieRepository = require('../repositories/movie.repository');
const screenRepository = require('../repositories/screen.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// Serialization of times: arrive as "HH:MM", stored as TIME.
function toTime(s) {
  if (!s) return null;
  return String(s).length === 5 ? `${s}:00` : s;
}

// POST /api/admin/shows
const createShow = asyncHandler(async (req, res) => {
  const { movie_id, screen_id, show_date, start_time, end_time, status, prices } = req.body;
  if (!movie_id || !screen_id || !show_date || !start_time) {
    throw new AppError('movie_id, screen_id, show_date and start_time are required', 400);
  }

  const [movie, screen] = await Promise.all([
    movieRepository.findById(Number(movie_id)),
    screenRepository.findById(Number(screen_id)),
  ]);
  if (!movie) throw new AppError('Movie not found', 404);
  if (!screen) throw new AppError('Screen not found', 404);

  const start = toTime(start_time);
  let end = toTime(end_time);
  if (!end) {
    // Derive end time from movie duration.
    const [mins] = start.split(':').map(Number);
    const total = mins * 60 + Number(movie.duration_minutes);
    const h = String(Math.floor(total / 60) % 24).padStart(2, '0');
    const m = String(total % 60).padStart(2, '0');
    end = `${h}:${m}:00`;
  }

  const overlap = await showRepository.hasOverlap(Number(screen_id), show_date, start, end);
  if (overlap) throw new AppError('A show already exists on this screen at that time', 409);

  const show = await showRepository.create({
    movie_id: Number(movie_id),
    screen_id: Number(screen_id),
    show_date,
    start_time: start,
    end_time: end,
    status: status || 'SCHEDULED',
  });

  if (prices && typeof prices === 'object') {
    await showRepository.setShowPrices(show.show_id, prices);
  }

  apiSuccess(res, { show: { show_id: show.show_id } }, 'Show created', 201);
});

// PUT /api/admin/shows/:id
const updateShow = asyncHandler(async (req, res) => {
  const showId = Number(req.params.id);
  const current = await showRepository.findById(showId);
  if (!current) throw new AppError('Show not found', 404);

  const next = {
    ...(req.body.movie_id ? { movie_id: Number(req.body.movie_id) } : {}),
    ...(req.body.screen_id ? { screen_id: Number(req.body.screen_id) } : {}),
    ...(req.body.show_date ? { show_date: req.body.show_date } : {}),
    ...(req.body.start_time ? { start_time: toTime(req.body.start_time) } : {}),
    ...(req.body.end_time ? { end_time: toTime(req.body.end_time) } : {}),
    ...(req.body.status ? { status: req.body.status } : {}),
  };

  const screenId = next.screen_id || current.screen_id;
  const date = next.show_date || current.show_date;
  const start = next.start_time || current.start_time;
  const end = next.end_time || current.end_time;

  const overlap = await showRepository.hasOverlap(screenId, date, start, end, showId);
  if (overlap) throw new AppError('A show already exists on this screen at that time', 409);

  const show = await showRepository.update(showId, next);
  if (req.body.prices && typeof req.body.prices === 'object') {
    await showRepository.setShowPrices(showId, req.body.prices);
  }
  apiSuccess(res, { show: await showRepository.findById(show.show_id) }, 'Show updated');
});

// GET /api/admin/shows - admin listing with filters
const listShows = asyncHandler(async (req, res) => {
  const { movieId, theatreId, date, status } = req.query;
  const shows = await showRepository.list({
    movieId, theatreId, date, status,
    limit: Number(req.query.limit || 200),
  });
  apiSuccess(res, { shows });
});

module.exports = { createShow, updateShow, listShows };