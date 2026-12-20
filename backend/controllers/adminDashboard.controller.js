const { promisePool } = require('../config/db');
const userRepository = require('../repositories/user.repository');
const bookingRepository = require('../repositories/booking.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/dashboard - KPIs from sp_get_admin_dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const [rows] = await promisePool.query('CALL sp_get_admin_dashboard()');
  // rows[0] = KPIs, rows[1] = top movies, rows[2] = city distribution
  const [kpis, topMovies, cityDistribution] = rows;
  apiSuccess(res, {
    kpis: kpis[0],
    topMovies,
    cityDistribution,
  });
});

// GET /api/admin/users - user management list
const listUsers = asyncHandler(async (req, res) => {
  const { role, status, search } = req.query;
  const limit = Number(req.query.limit) || 50;
  const offset = Number(req.query.offset) || 0;
  const users = await userRepository.list({ role, status, search, limit, offset });
  apiSuccess(res, { users });
});

// PATCH /api/admin/users/:id/status
const setUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['ACTIVE', 'INACTIVE', 'SUSPENDED'].includes(status)) {
    return apiSuccess(res, {}, 'Invalid status', 400);
  }
  const user = await userRepository.update(Number(req.params.id), { status });
  apiSuccess(res, { user }, 'User status updated');
});

// GET /api/admin/bookings - all bookings
const listAllBookings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const limit = Number(req.query.limit) || 50;
  const offset = Number(req.query.offset) || 0;
  const bookings = await bookingRepository.listAll({ status, limit, offset });
  apiSuccess(res, { bookings });
});

module.exports = { getDashboard, listUsers, setUserStatus, listAllBookings };