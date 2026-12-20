const theatreRepository = require('../repositories/theatre.repository');
const screenRepository = require('../repositories/screen.repository');
const seatRepository = require('../repositories/seat.repository');
const theatreManagerRepository = require('../repositories/theatreManager.repository');
const userRepository = require('../repositories/user.repository');
const { promisePool } = require('../config/db');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// ---- Theatres ---------------------------------------------------------------

const createTheatre = asyncHandler(async (req, res) => {
  const theatre = await theatreRepository.create(req.body);
  apiSuccess(res, { theatre }, 'Theatre created', 201);
});

const updateTheatre = asyncHandler(async (req, res) => {
  const theatre = await theatreRepository.update(Number(req.params.id), req.body);
  if (!theatre) throw new AppError('Theatre not found', 404);
  apiSuccess(res, { theatre }, 'Theatre updated');
});

const listTheatres = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const [theatres, cities] = await Promise.all([
    theatreRepository.list({ search, minRating: null }),
    theatreRepository.listCities(),
  ]);
  apiSuccess(res, { theatres, cities });
});

// Assign a THEATRE_MANAGER user to a theatre.
const assignManager = asyncHandler(async (req, res) => {
  const { user_id, manager_email, theatre_id } = req.body;
  if (!theatre_id) throw new AppError('theatre_id is required', 400);

  let user = null;
  if (user_id) {
    user = await userRepository.findById(Number(user_id));
  } else if (manager_email) {
    user = await userRepository.findByEmail(String(manager_email).toLowerCase());
  }
  if (!user) throw new AppError('User not found', 404);
  if (user.role !== 'THEATRE_MANAGER') {
    throw new AppError('Selected user is not a THEATRE_MANAGER', 400);
  }

  const conn = await promisePool.getConnection();
  try {
    await conn.beginTransaction();
    // one manager per theatre, one theatre per manager
    await conn.query('DELETE FROM theatre_managers WHERE user_id = ?', [user.user_id]);
    await conn.query('DELETE FROM theatre_managers WHERE theatre_id = ?', [theatre_id]);
    await theatreManagerRepository.assign(user.user_id, theatre_id, conn);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw new AppError('Could not assign manager: ' + err.message, 500);
  } finally {
    conn.release();
  }

  apiSuccess(res, { theatre: await theatreRepository.findById(Number(theatre_id)) }, 'Manager assigned');
});

// ---- Screens ----------------------------------------------------------------

const createScreen = asyncHandler(async (req, res) => {
  const { theatre_id, name, screen_type, rows_count, cols_count } = req.body;
  const screen = await screenRepository.create({
    theatreId: Number(req.params.theatreId || theatre_id),
    name,
    screenType: screen_type,
    rowsCount: rows_count,
    colsCount: cols_count,
  });
  apiSuccess(res, { screen }, 'Screen created', 201);
});

const listScreens = asyncHandler(async (req, res) => {
  const screens = await screenRepository.listByTheatre(Number(req.params.theatreId));
  apiSuccess(res, { screens });
});

// ---- Seats ------------------------------------------------------------------

const listSeats = asyncHandler(async (req, res) => {
  const seats = await seatRepository.listByScreen(Number(req.params.screenId));
  apiSuccess(res, { seats });
});

// Generate the seat grid for a screen (bulk insert).
const generateSeats = asyncHandler(async (req, res) => {
  const screenId = Number(req.params.screenId);
  const { rows_from = 1, rows_to = 10, cols = 12 } = req.body;
  const screen = await screenRepository.findById(screenId);
  if (!screen) throw new AppError('Screen not found', 404);
  const seats = await seatRepository.generateGrid(screenId, rows_from, rows_to, cols);
  await screenRepository.update(screenId, { rows_count: rows_to, cols_count: cols });
  apiSuccess(res, { seats }, `Generated seats for ${screen.name}`, 201);
});

module.exports = {
  createTheatre,
  updateTheatre,
  listTheatres,
  assignManager,
  createScreen,
  listScreens,
  listSeats,
  generateSeats,
};