require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const session = require('express-session');
const rateLimit = require('express-rate-limit');
const mysqlStore = require('express-mysql-session')(session);

const { sessionConnection, ping } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === 'production';

// ---------------------------------------------------------------------------
// Security headers (helmet) + hide framework signature
// ---------------------------------------------------------------------------
app.disable('x-powered-by');
app.use(
  helmet({
    contentSecurityPolicy: isProd ? undefined : false,
    crossOriginResourcePolicy: false,
  })
);

// ---------------------------------------------------------------------------
// Rate limiting - shape general abuse and lock brute-force vectors
// ---------------------------------------------------------------------------
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, data: null, message: 'Too many requests, slow down' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, data: null, message: 'Too many auth attempts, try again later' },
});

// ---------------------------------------------------------------------------
// CORS - allow the Vite dev server / configured frontend origin
// ---------------------------------------------------------------------------
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));

app.use('/api', apiLimiter);
// Brute-force guard only on credential endpoints (login/register/reset);
// mounting it on all of /api/auth would throttle the harmless GET /auth/me
// that every page load fires, locking users out of their session.
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/auth/reset-password', authLimiter);

// ---------------------------------------------------------------------------
// Session middleware - sessions persisted in MySQL (express-mysql-session)
// ---------------------------------------------------------------------------
const sessionStore = new mysqlStore(
  {
    expiration: (Number(process.env.SESSION_TTL_HOURS) || 24) * 3600 * 1000,
    createDatabaseTable: true,
    schema: {
      tableName: 'sessions',
      columnNames: {
        session_id: 'session_id',
        expires: 'expires',
        data: 'data',
      },
    },
  },
  sessionConnection
);

app.use(
  session({
    name: 'cinebook.sid',
    store: sessionStore,
    secret: process.env.SESSION_SECRET || 'dev-insecure-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: (Number(process.env.SESSION_TTL_HOURS) || 24) * 3600 * 1000,
    },
  })
);

// ---------------------------------------------------------------------------
// Health / info route
// ---------------------------------------------------------------------------
app.get('/api/health', async (req, res) => {
  try {
    await ping();
    res.json({ success: true, data: { status: 'ok' }, message: 'API is up' });
  } catch (err) {
    res.status(500).json({
      success: false,
      data: null,
      message: 'Database connection failed: ' + err.message,
    });
  }
});

// ---------------------------------------------------------------------------
// Routes (each phase mounts its router here)
// ---------------------------------------------------------------------------
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/movies', require('./routes/movie.routes'));
app.use('/api/theatres', require('./routes/theatre.routes'));
app.use('/api/shows', require('./routes/show.routes'));
app.use('/api/seat-locks', require('./routes/seatLock.routes'));
app.use('/api/bookings', require('./routes/booking.routes'));
app.use('/api/food', require('./routes/food.routes'));
app.use('/api/coupons', require('./routes/coupon.routes'));
app.use('/api/payments', require('./routes/payment.routes'));
app.use('/api/profile', require('./routes/profile.routes'));
app.use('/api/reviews', require('./routes/review.routes'));
app.use('/api/favorites', require('./routes/favorite.routes'));
app.use('/api/notifications', require('./routes/notification.routes'));
app.use('/api/manager', require('./routes/manager.routes'));
app.use('/api/reports', require('./routes/report.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

// ---------------------------------------------------------------------------
// Production frontend - serve the built SPA from ../frontend/dist so the whole
// app (UI + API) lives on one origin. Falls back to index.html for client-side
// routes; /api/* 404s stay JSON.
// ---------------------------------------------------------------------------
const FRONTEND_DIST = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(path.join(FRONTEND_DIST, 'index.html'))) {
  app.use(express.static(FRONTEND_DIST));
  app.get(/^\/(?!api\/).*/, (req, res) => {
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
  });
}

// ---------------------------------------------------------------------------
// Centralized 404 + error handling
// ---------------------------------------------------------------------------
const errorHandler = require('./middleware/errorHandler.middleware');

app.use((req, res) => {
  res.status(404).json({ success: false, data: null, message: 'Route not found' });
});

app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`CineBook API listening on http://localhost:${PORT} [${process.env.NODE_ENV || 'development'}]`);

  if (!isProd && (process.env.SESSION_SECRET || 'dev-insecure-secret') === 'dev-insecure-secret') {
    console.warn('WARNING: SESSION_SECRET is not set. Set a strong secret in .env before deploying.');
  }
});

// ---------------------------------------------------------------------------
// Graceful shutdown - close the HTTP server, then the MySQL pool.
// ---------------------------------------------------------------------------
async function shutdown(signal) {
  console.log(`\n${signal} received - shutting down gracefully…`);
  try {
    const { pool } = require('./config/db');
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown:', err);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// Surface unhandled rejections instead of silently failing
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});