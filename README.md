# 🎬 CineBook

### *Where Every Seat Tells a Story*

A premium movie ticket booking platform with an interactive 3D cinema hall experience, built with React, Three.js, Express.js, and MySQL.

---

## Features

### 🎟️ Booking Experience
- **Movie Browsing** — Search by title, filter by genre, language, certification, release status; sort by rating or release date
- **Location-Based Theatre Selection** — Select your city to see only nearby theatres
- **3D Cinema Hall** — Interactive Three.js-powered seat selection with orbit, zoom, and visual seat status
- **Seat Locking** — Server-side TTL-based locks prevent double-booking during checkout
- **Food & Beverages** — Browse and add snacks/drinks to your booking before payment
- **Server-Validated Coupons** — Admin-managed discount codes with percentage/flat discounts, usage limits, and min-booking thresholds
- **Simulated Payment** — UPI, Credit/Debit Card, and Net Banking; payment auto-confirms booking via database trigger
- **Digital Ticket** — QR-coded ticket with PDF download after successful payment

### 👤 User Features
- Session-based authentication with role differentiation (User / Admin / Theatre Manager)
- Profile management with booking history
- Movie reviews and ratings
- Favorite movies and theatres
- In-app notifications for booking updates and promotions

### 🎬 Admin Dashboard
- Full CRUD for movies, theatres, screens, and shows
- Manage seat categories and dynamic show pricing
- Coupon creation and management
- View all bookings with detailed breakdowns
- Revenue reports with date-range filtering
- Occupancy analytics per theatre

### 🎥 Theatre Manager Panel
- Manage screens, seats, and shows for assigned theatre
- Theatre-specific occupancy and revenue dashboards

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite + Tailwind CSS + Three.js (React Three Fiber + Drei) + Framer Motion |
| **Backend** | Node.js + Express.js |
| **Database** | MySQL 8+ |
| **Auth** | Session-based authentication with `express-mysql-session` + bcrypt password hashing |

---

## Getting Started

> **Windows users:** see [QUICKSTART.md](QUICKSTART.md) for full PowerShell
> instructions including Node + MySQL install, `.env` setup, and a 15-minute
> demo walkthrough.

### Prerequisites

- **Node.js** >= 18
- **MySQL** 8+
- **npm** or **yarn**

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/cinebook.git
cd cinebook
```

### 2. Set Up the Database

```bash
# Create the database, tables, views, triggers and stored procedures
mysql -u root -p < database/schema.sql

# Seed with sample data (12 movies, 3 theatres, users, bookings, coupons)
mysql -u root -p < database/seed.sql
```

> **Windows PowerShell:** the `<` redirect doesn't work — use one of:
> ```powershell
> cmd /c "mysql -u root -p < database\schema.sql"
> cmd /c "mysql -u root -p < database\seed.sql"
> ```

### 3. Start the Backend

```bash
cd backend
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MySQL credentials and a random SESSION_SECRET

# Start the server
npm run dev
```

### 4. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

### 5. Open the App

Navigate to **http://localhost:5173** in your browser.

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@cinebook.com` | `password` |
| **Theatre Manager** | `manager@cinebook.com` | `password` |
| **User** | `ravi@example.com` | `password` |

---

## Project Structure

```
MOVIE-TICKET-BOOKING-SYSTEM/
├── QUICKSTART.md                # Windows setup & run book (recommended)
├── database/
│   ├── schema.sql               # DDL: 30 tables, 4 views, 3 triggers, 5 procedures, constraints
│   └── seed.sql                 # DML: users, 12 movies, 3 theatres/6 screens, shows, food, coupons
├── backend/                     # Express + MySQL 8 REST API (session auth)
│   ├── .env / .env.example
│   ├── server.js                # App entry: mounts all routes, session store, helmet, rate limits
│   ├── config/db.js             # mysql2 pool + express-mysql-session pool
│   ├── middleware/
│   │   ├── auth.middleware.js   # requireAuth / requireRole (role-based access)
│   │   └── validate.middleware.js
│   ├── routes/
│   │   ├── auth.routes.js       # register, login, logout, me, forgot/reset password
│   │   ├── movie.routes.js      # list/search/filter, /genres, /:id, shows & theatres for a movie
│   │   ├── theatre.routes.js    # cities, list, /:id with screens & shows
│   │   ├── show.routes.js       # showtimes, available days, show detail + prices
│   │   ├── seatLock.routes.js   # acquire & release TTL seat locks
│   │   ├── booking.routes.js    # create (stored proc), cancel, /mine, /:id
│   │   ├── food.routes.js       # snack court categories + items
│   │   ├── coupon.routes.js     # list active, validate, admin CRUD (/admin)
│   │   ├── payment.routes.js    # methods + simulated payment
│   │   ├── profile.routes.js    # profile read/update, dashboard stats
│   │   ├── review.routes.js     # submit + list movie reviews
│   │   ├── favorite.routes.js   # favourite movies / theatres toggle + list
│   │   ├── notification.routes.js
│   │   ├── admin.routes.js      # dashboard, movies, theatres, screens, shows, users, bookings, content
│   │   ├── manager.routes.js    # manager dashboard & bookings
│   │   └── report.routes.js     # revenue / occupancy / popular-movie reports
│   ├── controllers/  services/  repositories/   # MVC layering (business logic + raw SQL)
│   ├── utils/                   # response, error (AppError), asyncHandler, sanitize
│   └── tests/                   # node:test unit + API smoke tests
└── frontend/                    # React 18 + Vite + Tailwind + Three.js
    ├── public/images/movies/*.svg    # 12 generated movie posters
    └── src/
        ├── components/
        │   ├── Navbar.jsx           # slim luxury nav + user/role dropdown
        │   ├── Footer.jsx
        │   ├── AuthShell.jsx        # cinematic letterbox auth layout (+ AuthBrand)
        │   ├── WelcomeSplash.jsx    # post-login welcome screen
        │   ├── MovieCard.jsx        # 3D tilt poster card
        │   ├── CinemaHall3D.jsx     # Three.js 3D seat map
        │   ├── Starfield.jsx / FilmGrain.jsx / Reveal.jsx
        │   ├── Toast.jsx / LoadingScreen.jsx / EmptyState.jsx / ErrorState.jsx
        │   └── Cart/  (CartContext.jsx)
        ├── context/                # AuthContext, BookingContext, LocationContext
        ├── services/api.js         # axios instance (baseURL /api, withCredentials)
        ├── layouts/RootLayout.jsx  # Navbar + Footer + welcome splash wrapper
        └── pages/
            ├── Home.jsx            # 3D floating poster-slider hero
            ├── Movies.jsx          # status tabs, search, genre/language/sort, poster masonry
            ├── MovieDetail.jsx     # plot, cast, showtimes
            ├── Theatres.jsx / TheatreDetail.jsx
            ├── Search.jsx
            ├── auth/  Login.jsx · Register.jsx · ForgotPassword.jsx
            ├── booking/  SelectShow.jsx · SelectSeats.jsx · FoodCourt.jsx · Checkout.jsx · Confirmation.jsx
            ├── profile/  Profile.jsx · MyBookings.jsx · BookingDetail.jsx · Favorites.jsx · Reviews.jsx
            ├── admin/  AdminLayout.jsx · AdminDashboard.jsx · AdminMovies.jsx · AdminTheatres.jsx
            │          · AdminShows.jsx · AdminUsers.jsx · AdminCoupons.jsx · AdminReports.jsx
            ├── manager/  ManagerLayout.jsx · ManagerDashboard.jsx · ManagerBookings.jsx
            └── NotFound.jsx
```

> **Note:** the "Database Schema Highlights" numbers below were verified against
> `schema.sql` — 30 tables, **4 views**, **3 triggers** and **5 stored procedures**.

---

## Database Schema Highlights

The MySQL database is the backbone of CineBook, designed with production-grade patterns:

- **30 tables** with proper primary keys, foreign keys, composite keys, unique constraints, and check constraints
- **4 Views** — `v_booking_report`, `v_revenue_report`, `v_movie_popularity`, `v_theatre_occupancy`
- **3 Triggers** — Auto-confirm on payment, auto-notification on booking, audit logging on status changes
- **5 Stored Procedures** — `sp_create_booking` (transactional with locking), `sp_cancel_booking`, `sp_get_admin_dashboard`, `sp_get_theatre_manager_dashboard`, `sp_revenue_report`, `sp_occupancy_report`
- **ACID Transactions** — Booking creation uses `START TRANSACTION`, `SELECT ... FOR UPDATE` row-level locking, and `COMMIT`/`ROLLBACK` to prevent double-booking under concurrent access
- **3NF Normalization** — Junction tables for M:N relationships, normalized pricing tiers, show-specific price overrides, and no transitive dependencies

---

## API Endpoints

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login with email/password |
| POST | `/api/auth/logout` | Destroy session |
| GET | `/api/auth/me` | Get current user from session |

### Movies

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/movies` | List movies (with filters, search, pagination) |
| GET | `/api/movies/:id` | Get movie details with genres, actors, directors |
| GET | `/api/movies/:id/reviews` | Get reviews for a movie |
| POST | `/api/movies/:id/reviews` | Submit a review (auth required) |

### Theatres & Shows

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/theatres` | List theatres (filter by city) |
| GET | `/api/theatres/:id` | Get theatre details with screens |
| GET | `/api/theatres/:id/shows` | List shows for a theatre |
| GET | `/api/shows/:id` | Get show details with pricing |
| GET | `/api/shows/:id/seats` | Get seat map with availability |

### Seat Locks & Bookings

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/seat-locks` | Temporarily lock seats (TTL-based) |
| DELETE | `/api/seat-locks` | Release own locked seats |
| POST | `/api/bookings` | Create booking (transactional via stored procedure) |
| GET | `/api/bookings/mine` | Get current user's bookings |
| GET | `/api/bookings/:id` | Get booking details with seats, food and payment |
| POST | `/api/bookings/:id/cancel` | Cancel booking and trigger refund |

### Food & Coupons

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/food` | Get food & beverage menu |
| POST | `/api/food/order` | Add food order to booking |
| POST | `/api/coupons/validate` | Validate a coupon code |

### Favourites & Notifications

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/favorites/movies` | Get user's favourite movies |
| POST | `/api/favorites/movies/toggle` | Toggle favourite movie (`{ movie_id }`) |
| GET | `/api/favorites/theatres` | Get user's favourite theatres |
| POST | `/api/favorites/theatres/toggle` | Toggle favourite theatre (`{ theatre_id }`) |
| GET | `/api/notifications` | Get user notifications |
| PUT | `/api/notifications/:id/read` | Mark notification as read |

### Admin (Admin role required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Admin dashboard summary |
| GET/POST/PUT/DELETE | `/api/admin/movies` | Movie CRUD |
| GET/POST/PUT/DELETE | `/api/admin/theatres` | Theatre CRUD |
| GET/POST/PUT/DELETE | `/api/admin/screens` | Screen CRUD |
| GET/POST/PUT/DELETE | `/api/admin/shows` | Show CRUD |
| GET/POST/PUT/DELETE | `/api/coupons/admin` | Coupon CRUD (admin) |
| GET | `/api/admin/bookings` | All bookings with filters |
| GET | `/api/admin/revenue` | Revenue report with date range |
| GET | `/api/admin/users` | User management |

### Theatre Manager (THEATRE_MANAGER role required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/manager/dashboard` | Theatre-specific dashboard |
| GET | `/api/manager/screens` | Manage screens for assigned theatre |
| GET/POST/PUT | `/api/manager/shows` | Manage shows for assigned theatre |
| GET | `/api/manager/occupancy` | Occupancy report |

---

## Documentation

- **[DBMS Project Report](docs/DBMS_REPORT.md)** — Comprehensive database documentation including ER diagram, relational schema, normalization analysis, DDL/DML scripts, stored procedures, triggers, views, transactions, security analysis, and sample queries.

---

## License

This project is built for educational purposes as part of a DBMS Course Project.

---

**Built for DBMS Course Project — September 2026**
