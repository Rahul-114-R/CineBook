const seatLockRepository = require('../repositories/seatLock.repository');
const showRepository = require('../repositories/show.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const LOCK_MINUTES = Number(process.env.SEAT_LOCK_MINUTES) || 8;

function sessionIdOf(req) {
  // Guests also get a lock namespace via their session id.
  return String(req.sessionID || 'guest-' + req.ip);
}

// Attach availability data to the show details.
const showAvailability = asyncHandler(async (req, res) => {
  const showId = Number(req.params.id);
  const show = await showRepository.findById(showId);
  if (!show) throw new AppError('Show not found', 404);

  const [availability, seats, prices] = await Promise.all([
    seatLockRepository.availability(showId),
    seatLockRepository.ownedBy({ showId, sessionId: sessionIdOf(req) }),
    showRepository.getShowPrices(showId),
  ]);

  apiSuccess(res, { show, seats: availability, myLocks: seats, prices });
});

// POST /api/seat-locks  { show_id, seat_ids[] }
const lockSeats = asyncHandler(async (req, res) => {
  const { show_id, seat_ids } = req.body;
  if (!show_id || !Array.isArray(seat_ids) || !seat_ids.length) {
    throw new AppError('show_id and seat_ids[] are required', 400);
  }
  if (seat_ids.length > 12) throw new AppError('You can lock at most 12 seats', 400);

  const show = await showRepository.findById(Number(show_id));
  if (!show) throw new AppError('Show not found', 404);
  if (new Date(`${show.show_date}T${show.start_time}`) < new Date()) {
    throw new AppError('This show has already started', 400);
  }

  const sessionId = sessionIdOf(req);
  const acquired = await seatLockRepository.acquire({
    showId: Number(show_id),
    seatIds: seat_ids.map(Number),
    sessionId,
    userId: req.user ? req.user.user_id : null,
    minutes: LOCK_MINUTES,
  });

  const available = await seatLockRepository.availability(Number(show_id));
  const myLocks = await seatLockRepository.ownedBy({ showId: Number(show_id), sessionId });

  apiSuccess(
    res,
    { acquired, seatIds: myLocks, availability: available },
    `Locked ${acquired} seat(s) for ${LOCK_MINUTES} minutes`
  );
});

// DELETE /api/seat-locks  { show_id, seat_ids[]? }  (release own locks)
const releaseSeats = asyncHandler(async (req, res) => {
  const { show_id, seat_ids } = req.body;
  if (!show_id) throw new AppError('show_id is required', 400);
  const released = await seatLockRepository.release({
    showId: Number(show_id),
    sessionId: sessionIdOf(req),
    seatIds: Array.isArray(seat_ids) ? seat_ids.map(Number) : null,
  });
  apiSuccess(res, { released }, `Released ${released} lock(s)`);
});

module.exports = { showAvailability, lockSeats, releaseSeats };