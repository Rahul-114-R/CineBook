# CineBook — Setup & Run Guide (Windows)

Practical runbook for getting **CineBook** running on your own machine. The app has
never been executed on this laptop yet, so follow this top-to-bottom once.

> TL;DR: install Node 18+ and MySQL 8.0+, create `backend/.env`, load
> `database/schema.sql` + `database/seed.sql`, then `npm run dev` in
> `backend` and `frontend`.

---

## 1. Install prerequisites (once)

### Node.js 18+ (required: 18, 20, or 22 LTS)
1. Go to <https://nodejs.org/en/download> → download the **Windows x64 .msi** LTS.
2. Run the installer. Leave all defaults (installs `npm` too).
3. Verify in a new PowerShell window:
   ```powershell
   node -v   # → v18.x / v20.x / v22.x
   npm -v    # → 10.x
   ```

### MySQL Community Server 8.0+
1. <https://dev.mysql.com/downloads/windows/installer/8.0.html> → download the
   **MySQL Installer for Windows** (Web or Full).
2. During setup pick **Server only** (or Full for Workbench too).
3. Choose **MySQL Server 8.0.x**, use the default port `3306`, and set a **root
   password** you'll remember (e.g. store it in `backend/.env`).
4. Keep the service running automatically (`Windows Service` → autostart).
5. Verify (new PowerShell):
   ```powershell
   mysql --version
   # if not found on PATH, open "MySQL Command Line Client" from Start menu instead
   ```

---

## 2. Configure the backend

1. Open `backend/` and copy the template:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
2. Edit `backend/.env` and set at minimum:
   ```ini
   DB_USER=root
   DB_PASSWORD=YOUR_MYSQL_ROOT_PASSWORD
   SESSION_SECRET=<paste a long random string>
   ```
   Generate the secret with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

> `.env` already exists on this laptop — just make sure `DB_PASSWORD` matches
> your MySQL root password and `DB_NAME` stays `cinebook`.

---

## 3. Load the database

`schema.sql` creates the `cinebook` database, all tables, indexes, **4 views,
3 triggers, 5 stored procedures**, and inserts **396 seats** per screen.
`seed.sql` (run **after**) inserts users, 12 movies, 3 theatres/6 screens, shows
for the next 7 days, snack court items, and sample bookings/coupons.

Open a PowerShell **in the project root** and run:

```powershell
# Option A — via cmd (recommended; PowerShell does not support `<` redirect)
cmd /c "mysql -u root -p < database\schema.sql"
cmd /c "mysql -u root -p < database\seed.sql"

# Option B — pure PowerShell
Get-Content database\schema.sql | mysql -u root -p
Get-Content database\seed.sql   | mysql -u root -p
```

You'll be prompted for the MySQL root password each time.

**Verify it worked:**
```powershell
mysql -u root -p -e "USE cinebook; SHOW TABLES;"
# expect: actors, admin_dashboards, bookings, ..., plus views and ~5 procedures
```

`npm test` in `backend` also runs a quick unit check; the smoke test auto-skips
until the API is reachable.

---

## 4. Start the backend

```powershell
cd backend
npm install        # first run only; fetches dependencies
npm run dev        # nodemon, auto-restarts on changes  → http://localhost:5000
```

You should see:
```
CineBook API listening on http://localhost:5000 [development]
```
Leave this window open. Quick sanity check in another window:
```powershell
curl http://localhost:5000/api/theatres/cities
```

---

## 5. Start the frontend

In a **second** PowerShell window:

```powershell
cd frontend
npm install        # first run only
npm run dev        # Vite dev server → http://localhost:5173
```

Open <http://localhost:5173> — the 3D poster carousel should auto-rotate on the
home screen. Vite proxies `/api` requests to `:5000` automatically.

---

## 6. Demo accounts (all passwords: `password`)

| Role            | Email                  | What to explore                          |
|-----------------|------------------------|------------------------------------------|
| Admin           | `admin@cinebook.com`   | `/admin` — dashboard, movies, theatres, shows, **coupons**, users, reports |
| Theatre manager | `manager@cinebook.com` | `/manager` — hall KPIs & today's bookings |
| Regular user    | `ravi@example.com`     | Full booking flow, favorites, reviews    |

---

## 7. 15-minute demo walkthrough (viva/screenshot script)

1. **Home** — hero slider auto-rotates every 4 s; hover pauses it; drag of the
   mouse tilts the carousel. Scroll: Now Showing → Coming Soon → value props.
2. **Movies** — `/movies` tab strip (Now Showing / Coming Soon / All), type a
   title + Enter, pick a genre/language, switch sort (Newest / Highest Rated / A–Z).
   Poster cards tilt in 3D on hover.
3. **Movie detail** — `/movies/avatar-fire-ash`: plot, cast, showtimes by theatre.
4. **Booking flow** (sign in as `ravi@example.com` first):
   `Book Now → movie detail → pick date & screen → 3D seat picker (click seats,
   locked by others show differently) → Snack Court (add popcorn + drink) →
   Checkout (paste coupon code, pick UPI) → Pay → **animated e-ticket** with
   QR block → **Download ticket** (saves an HTML ticket).
5. **Admin** — sign in as `admin@cinebook.com`, `/admin/coupons`: create
   `DEMO50` (50% off, min ₹300), pause/resume it, then `/admin/reports`.
6. **Manager** — `manager@cinebook.com` → `/manager` occupancy dashboard.
7. **Profile** — `/profile`: bookings list, cancellation (releases seats + refund),
   add a review, toggling favourites.

---

## 8. Utilities

```powershell
# Backend unit tests (safe to run anytime; smoke test skips if server is down)
cd backend
npm test

# Full API smoke test (requires backend + seeded DB running)
npm exec -- node --test tests\api.smoke.test.js

# Reset the database to factory seed (destructive — wipes bookings you made)
cd <project root>
cmd /c "mysql -u root -p < database\schema.sql"
cmd /c "mysql -u root -p < database\seed.sql"
```

---

## 9. Troubleshooting

| Symptom | Fix |
|---|---|
| `mysql: command not found` | Installer didn't add to PATH → use **MySQL Command Line Client** from Start menu, or add `C:\Program Files\MySQL\MySQL Server 8.0\bin` to PATH. |
| `ER_ACCESS_DENIED ... root` | `DB_PASSWORD` in `backend/.env` doesn't match the MySQL root password. |
| `ER_BAD_DB_ERROR: Unknown database 'cinebook'` | schema.sql didn't complete (bad password / redirect) → re-run step 3. |
| Backend `ECONNREFUSED 3306` | MySQL service isn't running → Start menu → Services → start `MySQL80`. |
| Port 5000/5173 already in use | Change `PORT` in `backend/.env`, or edit `frontend/vite.config.js` server port + proxy target to match. |
| Frontend loads, data empty | Vite proxy needs the backend running — check the backend window for errors. |
| `npm install` slow / network | Re-run it; or use `npm install --registry=https://registry.npmjs.org`. |
| Sessions don't persist | Check the `sessions` table exists (created by `schema.sql`), and that `SESSION_SECRET` is set. |
| Food/payment screens skipped seats | Bookings require ≥1 seat; if you left mid-flow, seat locks auto-release after `SEAT_LOCK_MINUTES` (8 min, in `.env`). |

---

## 10. Project layout cheat-sheet

```
MOVIE-TICKET-BOOKING-SYSTEM/
├── database/schema.sql      # full schema: constraints, 4 views, 3 triggers, 5 procedures
├── database/seed.sql        # demo data (users, movies, shows, snacks, coupons, bookings)
├── backend/                 # Express + MySQL 8 (REST API, session auth)
│   ├── .env                 # your local config (DB creds, ports, secret)
│   └── tests/               # node:test unit + API smoke tests
└── frontend/                # React + Vite + Tailwind + Three.js (3D seat map, hero carousel)
    └── public/images/movies/*.svg   # 12 generated movie posters
```