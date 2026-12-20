const theatreRepository = require('../repositories/theatre.repository');
const showRepository = require('../repositories/show.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// GET /api/theatres?city=&minRating=&search=
const listTheatres = asyncHandler(async (req, res) => {
  const { city, minRating, search } = req.query;
  const [theatres, cities] = await Promise.all([
    theatreRepository.list({ city, minRating, search }),
    theatreRepository.listCities(),
  ]);
  apiSuccess(res, { theatres, cities });
});

// GET /api/theatres/cities
const listCities = asyncHandler(async (req, res) => {
  const cities = await theatreRepository.listCities();
  apiSuccess(res, { cities });
});

// GET /api/theatres/:id
const getTheatre = asyncHandler(async (req, res) => {
  const theatre = await theatreRepository.detail(Number(req.params.id));
  if (!theatre) throw new AppError('Theatre not found', 404);
  apiSuccess(res, { theatre });
});

// GET /api/theatres/:id/shows?date=&movieId=
const getTheatreShows = asyncHandler(async (req, res) => {
  const theatreId = Number(req.params.id);
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const shows = await showRepository.listByTheatreDate(theatreId, date);
  apiSuccess(res, { shows, date });
});

module.exports = { listTheatres, listCities, getTheatre, getTheatreShows };