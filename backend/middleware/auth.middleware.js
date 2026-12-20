const userRepository = require('../repositories/user.repository');
const theatreManagerRepository = require('../repositories/theatreManager.repository');
const AppError = require('../utils/AppError');

// Routes below this middleware require an authenticated session.
async function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return next(new AppError('Authentication required. Please log in.', 401));
  }
  try {
    const user = await userRepository.findById(req.session.userId);
    if (!user || user.status !== 'ACTIVE') {
      req.session.destroy(() => {});
      return next(new AppError('Your session is no longer valid.', 401));
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

// Attach req.user if a valid session exists, but never block the request.
async function optionalAuth(req, res, next) {
  if (req.session && req.session.userId) {
    const user = await userRepository.findById(req.session.userId).catch(() => null);
    if (user) req.user = user;
  }
  next();
}

// Role guard - place after requireAuth.
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to access this resource', 403));
    }
    next();
  };
}

// Theatre-manager guard: verifies the manager's session and resolves their
// assigned theatre. If a theatreId is supplied in the request it must match
// the assignment; otherwise the assignment itself is used.
async function requireTheatreManager(req, res, next) {
  if (!req.user || req.user.role !== 'THEATRE_MANAGER') {
    return next(new AppError('Theatre manager access required', 403));
  }
  try {
    const assignment = await theatreManagerRepository.findByUserId(req.user.user_id);
    if (!assignment) {
      return next(new AppError('No theatre is assigned to this account', 403));
    }
    const requestedTheatreId =
      req.params.theatreId || req.body.theatreId || req.query.theatreId;
    if (requestedTheatreId && Number(requestedTheatreId) !== assignment.theatre_id) {
      return next(new AppError('You are not assigned to this theatre', 403));
    }
    req.managedTheatreId = assignment.theatre_id;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { requireAuth, optionalAuth, requireRole, requireTheatreManager };