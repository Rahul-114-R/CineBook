const showRepository = require('../repositories/show.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// GET /api/shows?movieId=&date=&city=
const listShows = asyncHandler(async (req, res) => {
  const { movieId, date, city } = req.query;
  if (!movieId) throw new AppError('movieId is required', 400);

  const dateStr = date || new Date().toISOString().slice(0, 10);
  const shows = await showRepository.listForMovie({ movieId: Number(movieId), date: dateStr, city });
  apiSuccess(res, { shows, date: dateStr });
});

// GET /api/shows/date-options  - next 7 days for the date picker
const dateOptions = asyncHandler(async (req, res) => {
  const days = [];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const label = i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' });
    days.push({
      date: d.toISOString().slice(0, 10),
      label: i === 0 ? 'Today' : label,
      day: d.toLocaleDateString('en-IN', { day: 'numeric' }),
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
    });
  }
  apiSuccess(res, { days });
});

// GET /api/shows/:id - single show with prices
const getShow = asyncHandler(async (req, res) => {
  const show = await showRepository.findById(Number(req.params.id));
  if (!show) throw new AppError('Show not found', 404);
  const prices = await showRepository.getShowPrices(show.show_id);
  apiSuccess(res, { show, prices });
});

module.exports = { listShows, dateOptions, getShow };