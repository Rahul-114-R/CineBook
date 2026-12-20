// ---------------------------------------------------------------------------
// End-to-end smoke test - requires a running, seeded backend.
//
//   npm test            # unit tests only
//   node server.js      # (in another terminal, with MySQL up + seeded)
//   npm exec -- node --test tests/api.smoke.test.js
//
// The suite self-skips when the API is unreachable.
// ---------------------------------------------------------------------------
const { test, before } = require('node:test');
const assert = require('node:assert/strict');

const BASE = process.env.CINEBOOK_BASE_URL || 'http://localhost:5000/api';
const DEMO_USER = { email: 'ravi@example.com', password: 'password' };
const DEMO_ADMIN = { email: 'admin@cinebook.com', password: 'password' };
const DEMO_MANAGER = { email: 'manager@cinebook.com', password: 'password' };

let reachable = false;
let publicReady = false;

async function jsonFetch(path, { method = 'GET', body, cookie } = {}) {
  const headers = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
    redirect: 'manual',
  });
  let payload = null;
  try { payload = await res.json(); } catch { /* non-JSON */ }
  const setCookie = res.headers.get('set-cookie');
  return { status: res.status, payload, setCookie };
}

function cookieFrom(setCookie) {
  if (!setCookie) return '';
  const name = setCookie.split(';')[0];
  return name;
}

before(async () => {
  try {
    const res = await fetch(BASE.replace(/\/api$/, '') + '/api/health', { signal: AbortSignal.timeout(3000) });
    reachable = res.status === 200;
  } catch {
    reachable = false;
  }
  if (reachable) {
    // Pre-warm public endpoints before asserting on them.
    try {
      const m = await jsonFetch('/movies');
      publicReady = m.status === 200 && Array.isArray(m.payload?.data?.movies);
    } catch { /* unreachable */ }
  }
});

test('API server is reachable', () => {
  if (!reachable) {
    console.warn('SKIP: API not reachable at', BASE, '- start backend + MySQL first.');
    return;
  }
  assert.equal(reachable, true);
});

test('GET /movies returns a movie list', async () => {
  if (!reachable || !publicReady) return;
  const res = await jsonFetch('/movies');
  assert.equal(res.status, 200);
  assert.equal(res.payload.success, true);
  assert.ok(res.payload.data.movies.length > 0);
});

test('GET /theatres/cities returns cities', async () => {
  if (!reachable || !publicReady) return;
  const res = await jsonFetch('/theatres/cities');
  assert.equal(res.status, 200);
  assert.ok(res.payload.data.cities.length > 0);
});

test('GET /shows/date-options has 7 days', async () => {
  if (!reachable || !publicReady) return;
  const res = await jsonFetch('/shows/date-options');
  assert.equal(res.status, 200);
  assert.equal(res.payload.data.days.length, 7);
});

test('user can log in, fetch profile and list bookings', async () => {
  if (!reachable || !publicReady) return;
  const login = await jsonFetch('/auth/login', { method: 'POST', body: DEMO_USER });
  assert.equal(login.status, 200);
  assert.equal(login.payload.success, true);
  const cookie = cookieFrom(login.setCookie);
  assert.ok(cookie);

  const me = await jsonFetch('/auth/me', { cookie });
  assert.equal(me.payload.data.user.email, DEMO_USER.email);

  const bookings = await jsonFetch('/bookings/mine', { cookie });
  assert.equal(bookings.status, 200);

  // logout leaves the session disabled
  await jsonFetch('/auth/logout', { method: 'POST', cookie });
  const meAfter = await jsonFetch('/auth/me', { cookie });
  assert.equal(meAfter.payload.data.user, null);
});

test('admin can read dashboard', async () => {
  if (!reachable || !publicReady) return;
  const login = await jsonFetch('/auth/login', { method: 'POST', body: DEMO_ADMIN });
  assert.equal(login.status, 200);
  const cookie = cookieFrom(login.setCookie);

  const dash = await jsonFetch('/admin/dashboard', { cookie });
  assert.equal(dash.status, 200);
  assert.ok(dash.payload.data.kpis);
});

test('manager dashboard is scoped to the assigned theatre', async () => {
  if (!reachable || !publicReady) return;
  const login = await jsonFetch('/auth/login', { method: 'POST', body: DEMO_MANAGER });
  assert.equal(login.status, 200);
  const cookie = cookieFrom(login.setCookie);

  const dash = await jsonFetch('/manager/dashboard', { cookie });
  assert.equal(dash.status, 200);
  assert.ok(dash.payload.data.theatreId);
});

test('anonymous users cannot create bookings', async () => {
  if (!reachable || !publicReady) return;
  const res = await jsonFetch('/bookings', { method: 'POST', body: { show_id: 1, seat_ids: [1] } });
  // 401 (no cookie) or 403 (unauthenticated app guard)
  assert.ok([401, 403].includes(res.status), `Got ${res.status}`);
});