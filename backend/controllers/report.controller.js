const { promisePool } = require('../config/db');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// GET /api/reports/booking?from=&to=&theatreId=
const bookingReport = asyncHandler(async (req, res) => {
  const { from, to, theatreId } = req.query;
  const [rows] = await promisePool.query(
    `SELECT * FROM v_booking_report
      WHERE (? IS NULL OR show_date >= ?)
        AND (? IS NULL OR show_date <= ?)
        AND (? IS NULL OR theatre_id = ?)
      ORDER BY show_date DESC, start_time`,
    [from || null, from || null, to || null, to || null, theatreId || null, theatreId || null]
  );
  apiSuccess(res, { report: rows });
});

// GET /api/reports/revenue?from=&to=&theatreId=  (sp_revenue_report)
const revenueReport = asyncHandler(async (req, res) => {
  const { from, to, theatreId } = req.query;
  const [rows] = await promisePool.query(
    'CALL sp_revenue_report(?, ?, ?)',
    [from || null, to || null, theatreId || null]
  );
  apiSuccess(res, { report: rows[0] });
});

// GET /api/reports/occupancy?theatreId=  (sp_occupancy_report)
const occupancyReport = asyncHandler(async (req, res) => {
  const { theatreId } = req.query;
  const [rows] = await promisePool.query('CALL sp_occupancy_report(?)', [theatreId || null]);
  apiSuccess(res, { report: rows[0] });
});

// GET /api/reports/movie-popularity  (v_movie_popularity view)
const moviePopularity = asyncHandler(async (req, res) => {
  const [rows] = await promisePool.query(
    'SELECT * FROM v_movie_popularity ORDER BY popularity_rank LIMIT 20'
  );
  apiSuccess(res, { report: rows });
});

module.exports = {
  bookingReport,
  revenueReport,
  occupancyReport,
  moviePopularity,
};