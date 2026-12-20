const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const SALT_ROUNDS = 10;

function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 6) {
    return 'Password must be at least 6 characters long';
  }
  return null;
}

// Signed, expiring reset token (stateless, no extra DB table required).
function createResetToken(userId, secret, ttlMs = 60 * 60 * 1000) {
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp: Date.now() + ttlMs })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyResetToken(token, secret) {
  try {
    const [payload, sig] = token.split('.');
    const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
    if (sig !== expected) return null;
    const { sub, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (Date.now() > exp) return null;
    return sub;
  } catch (err) {
    return null;
  }
}

module.exports = {
  hashPassword,
  comparePassword,
  isValidEmail,
  validatePasswordStrength,
  createResetToken,
  verifyResetToken,
};