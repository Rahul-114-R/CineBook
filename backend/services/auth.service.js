const userRepository = require('../repositories/user.repository');
const cryptoUtils = require('../utils/crypto');
const AppError = require('../utils/AppError');

async function register({ name, email, password, phone }) {
  if (!name || !email || !password) {
    throw new AppError('Name, email and password are required', 400);
  }
  if (!cryptoUtils.isValidEmail(email)) {
    throw new AppError('Invalid email address', 400);
  }
  const pwdError = cryptoUtils.validatePasswordStrength(password);
  if (pwdError) throw new AppError(pwdError, 400);

  const existing = await userRepository.findByEmail(email);
  if (existing) throw new AppError('An account with this email already exists', 409);

  const passwordHash = await cryptoUtils.hashPassword(password);
  return userRepository.create({ name, email, passwordHash, phone });
}

async function login({ email, password }) {
  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }
  const user = await userRepository.findByEmail(email);
  if (!user) throw new AppError('Invalid email or password', 401);

  const ok = await cryptoUtils.comparePassword(password, user.password_hash);
  if (!ok) throw new AppError('Invalid email or password', 401);

  if (user.status !== 'ACTIVE') {
    throw new AppError('Your account is not active. Contact support.', 403);
  }

  await userRepository.updateLastLogin(user.user_id);
  return {
    user_id: user.user_id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    profile_image: user.profile_image,
    last_login: user.last_login,
  };
}

async function ensureAuthenticated(req) {
  return req.session.userId ? req.session.userId : null;
}

module.exports = { register, login, ensureAuthenticated };