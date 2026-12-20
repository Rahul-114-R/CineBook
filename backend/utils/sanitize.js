// Lightweight input sanitization helpers.
// These strip control characters and null bytes that can slip past JSON
// parsing (e.g. a user-supplied name containing \u0000) and enforce a safe
// maximum length. They are a defense-in-depth layer - mysql2 parameterization
// already prevents SQL injection.

function sanitizeString(value, maxLength = 500) {
  if (value === undefined || value === null) return value;
  let str = String(value);
  // eslint-disable-next-line no-control-regex
  str = str.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (str.length > maxLength) str = str.slice(0, maxLength);
  return str;
}

// Sanitize a whole object of string-ish values, returning a copy.
function sanitizeBody(obj, { fields, maxLength }) {
  const out = { ...obj };
  for (const f of fields) {
    if (out[f] !== undefined && out[f] !== null) {
      out[f] = sanitizeString(out[f], maxLength);
    }
  }
  return out;
}

module.exports = { sanitizeString, sanitizeBody };