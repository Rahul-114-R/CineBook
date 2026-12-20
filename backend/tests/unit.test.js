const { test } = require('node:test');
const assert = require('node:assert/strict');

const AppError = require('../utils/AppError');
const { apiSuccess, apiError } = require('../utils/response');
const { sanitizeString, sanitizeBody } = require('../utils/sanitize');
const {
  hashPassword,
  comparePassword,
  isValidEmail,
  validatePasswordStrength,
  createResetToken,
  verifyResetToken,
} = require('../utils/crypto');

// ---------------------------------------------------------------------------
// AppError
// ---------------------------------------------------------------------------
test('AppError carries name/status/details', () => {
  const err = new AppError('boom', 409, { field: 'x' });
  assert.equal(err.name, 'AppError');
  assert.equal(err.message, 'boom');
  assert.equal(err.status, 409);
  assert.deepEqual(err.details, { field: 'x' });
});

test('AppError defaults to 400 and no details', () => {
  const err = new AppError('bad request');
  assert.equal(err.status, 400);
  assert.equal(err.details, null);
});

// ---------------------------------------------------------------------------
// Response envelope
// ---------------------------------------------------------------------------
test('apiSuccess builds a 200 {success:true} envelope', () => {
  const res = {
    status() { return this; },
    json(payload) { return payload; },
  };
  const out = apiSuccess(res, { a: 1 }, 'hi');
  assert.equal(out.success, true);
  assert.deepEqual(out.data, { a: 1 });
  assert.equal(out.message, 'hi');
});

test('apiError builds a {success:false} envelope with status', () => {
  const statuses = [];
  const res = {
    status(s) { statuses.push(s); return this; },
    json(payload) { return payload; },
  };
  const out = apiError(res, 'nope', 404);
  assert.equal(statuses[0], 404);
  assert.equal(out.success, false);
  assert.equal(out.message, 'nope');
});

// ---------------------------------------------------------------------------
// Sanitize
// ---------------------------------------------------------------------------
test('sanitizeString strips control chars, trims and caps length', () => {
  assert.equal(sanitizeString('  hello\u0000\u0001world  ', 50), 'helloworld');
  assert.equal(sanitizeString('a'.repeat(500), 10), 'a'.repeat(10));
  assert.equal(sanitizeString(undefined), undefined);
  assert.equal(sanitizeString(42, 10), '42'); // coerced
});

test('sanitizeBody only touches listed fields', () => {
  const out = sanitizeBody({ name: ' A\u0000 ', other: 'keep-me' }, {
    fields: ['name'],
    maxLength: 50,
  });
  assert.equal(out.name, 'A');
  assert.equal(out.other, 'keep-me');
});

// ---------------------------------------------------------------------------
// Crypto
// ---------------------------------------------------------------------------
test('bcrypt hash/compare round-trip', async () => {
  const hash = await hashPassword('password');
  assert.notEqual(hash, 'password');
  assert.equal(await comparePassword('password', hash), true);
  assert.equal(await comparePassword('nope', hash), false);
});

test('email + password validation helpers', () => {
  assert.equal(isValidEmail('a@b.co'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(validatePasswordStrength('123'), 'Password must be at least 6 characters long');
  assert.equal(validatePasswordStrength('123456'), null);
});

test('reset token verifies with correct secret and rejects tampered/other-secret', () => {
  const token = createResetToken(7, 'secret-A');
  assert.equal(verifyResetToken(token, 'secret-A'), 7);
  assert.equal(verifyResetToken(token, 'secret-B'), null);
  const [payload] = token.split('.');
  const forged = `${payload}.A${payload.slice(1, 10)}`;
  assert.equal(verifyResetToken(forged, 'secret-A'), null);
  assert.equal(verifyResetToken('garbage', 'secret-A'), null);
});