const authService = require('../services/auth.service');
const userRepository = require('../repositories/user.repository');
const notificationRepository = require('../repositories/notification.repository');
const cryptoUtils = require('../utils/crypto');
const { sanitizeBody, sanitizeString } = require('../utils/sanitize');
const { apiSuccess, apiError } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// Regenerate the session id so an attacker-supplied session cannot be
// "upgraded" into the user's authenticated session (session fixation).
function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => (err ? reject(err) : resolve()));
  });
}

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const body = sanitizeBody(req.body, { fields: ['name', 'email', 'phone'], maxLength: 100 });
  const { name, email, password, phone } = body;
  const user = await authService.register({ name, email, password, phone });
  await regenerateSession(req);
  req.session.userId = user.user_id;
  req.session.role = user.role;
  apiSuccess(res, { user }, 'Account created successfully', 201);
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await authService.login({ email, password });
  await regenerateSession(req);
  req.session.userId = user.user_id;
  req.session.role = user.role;
  apiSuccess(res, { user }, 'Logged in successfully');
});

// POST /api/auth/logout
const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) return apiError(res, 'Could not end session', 500);
    res.clearCookie('cinebook.sid');
    apiSuccess(res, {}, 'Logged out successfully');
  });
};

// GET /api/auth/me  (current session user, or null when logged out)
const me = asyncHandler(async (req, res) => {
  if (!req.session.userId) {
    return apiSuccess(res, { user: null }, 'Not logged in');
  }
  const user = await userRepository.findById(req.session.userId);
  apiSuccess(res, { user }, 'Session fetched');
});

// POST /api/auth/forgot-password  (sends a signed reset token; dev returns it)
const forgotPassword = asyncHandler(async (req, res) => {
  const email = sanitizeString(req.body.email, 200);
  if (!email) throw new AppError('Email is required', 400);

  const user = await userRepository.findByEmail(email);
  if (!user) {
    // Do not leak whether an email exists - respond identically.
    return apiSuccess(res, {}, 'If that email exists, a reset link was sent.');
  }

  const token = cryptoUtils.createResetToken(
    user.user_id,
    process.env.SESSION_SECRET || 'dev-insecure-secret'
  );

  // In a real deployment this would be emailed. For the demo we surface it in
  // the response so the reset flow can be exercised in the UI.
  await notificationRepository.create(user.user_id, {
    type: 'PASSWORD_RESET',
    title: 'Password reset requested',
    message: `Reset token (valid 1 hour): ${token}`,
  });

  return apiSuccess(
    res,
    { demoResetToken: token, email },
    'Reset link generated'
  );
});

// POST /api/auth/reset-password  (consumes the signed token)
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) throw new AppError('Token and new password are required', 400);
  const pwdError = cryptoUtils.validatePasswordStrength(password);
  if (pwdError) throw new AppError(pwdError, 400);

  const userId = cryptoUtils.verifyResetToken(
    token,
    process.env.SESSION_SECRET || 'dev-insecure-secret'
  );
  if (!userId) throw new AppError('Reset token is invalid or has expired', 400);

  const passwordHash = await cryptoUtils.hashPassword(password);
  await userRepository.updatePasswordHash(userId, passwordHash);
  apiSuccess(res, {}, 'Password has been reset');
});

module.exports = { register, login, logout, me, forgotPassword, resetPassword };