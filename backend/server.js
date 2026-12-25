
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
// Security headers - allow the YouTube IFrame API and embedded player
// while retaining Helmet's other default security policies.
// ---------------------------------------------------------------------------
app.disable('x-powered-by');

const defaultCspDirectives =
  helmet.contentSecurityPolicy.getDefaultDirectives();

app.use(
  helmet({
    contentSecurityPolicy: isProd
      ? {
          directives: {
            ...defaultCspDirectives,

            'script-src': [
              "'self'",
              'https://www.youtube.com',
              'https://s.ytimg.com',
            ],

            'frame-src': [
              "'self'",
              'https://www.youtube.com',
              'https://www.youtube-nocookie.com',
            ],

            'img-src': [
              ...(defaultCspDirectives['img-src'] || ["'self'", 'data:']),
              'blob:',
              'https://i.ytimg.com',
              'https://*.ytimg.com',
            ],

            'connect-src': [
              ...(defaultCspDirectives['connect-src'] || ["'self'"]),
              'https://www.youtube.com',
              'https://*.youtube.com',
              'https://*.googlevideo.com',
            ],
          },
        }
      : false,

    crossOriginResourcePolicy: false,
  })
);

// ---------------------------------------------------------------------------
// Rate limiting
// ---------------------------------------------------------------------------
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    message: 'Too many requests, slow down',
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    message: 'Too many auth attempts, try again later',
  },
});

// ---------------------------------------------------------------------------
// CORS
// ---------------------------------------------------------------------------
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));

app.use('/api', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/auth/reset-password', authLimiter);

// ---------------------------------------------------------------------------
// Session middleware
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
// Health route
// ---------------------------------------------------------------------------
app.get('/api/health', async (req, res) => {
  try {
    await ping();
    res.json({
      success: true,
      data: { status: 'ok' },
      message: 'API is up',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      data: null,
      message: 'Database connection failed: ' + err.message,
    });
  }
});

// ---------------------------------------------------------------------------
// API routes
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
// Production frontend
// ---------------------------------------------------------------------------
const FRONTEND_DIST = path.join(__dirname, '..', 'frontend', 'dist');

if (fs.existsSync(path.join(FRONTEND_DIST, 'index.html'))) {
  app.use(express.static(FRONTEND_DIST));

  app.get(/^\/(?!api\/).*/, (req, res) => {
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
  });
}

// ---------------------------------------------------------------------------
// 404 and error handling
// ---------------------------------------------------------------------------
const errorHandler = require('./middleware/errorHandler.middleware');

app.use((req, res) => {
  res.status(404).json({
    success: false,
    data: null,
    message: 'Route not found',
  });
});

app.use(errorHandler);

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------
const server = app.listen(PORT, () => {
  console.log(
    `CineVerse API listening on http://localhost:${PORT} [${process.env.NODE_ENV || 'development'}]`
  );

  if (
    !isProd &&
    (process.env.SESSION_SECRET || 'dev-insecure-secret') ===
      'dev-insecure-secret'
  ) {
    console.warn(
      'WARNING: SESSION_SECRET is not set. Set a strong secret in .env before deploying.'
    );
  }
});

// ---------------------------------------------------------------------------
// Graceful shutdown
// ---------------------------------------------------------------------------
async function shutdown(signal) {
  console.log(`\n${signal} received - shutting down gracefully...`);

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

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});
