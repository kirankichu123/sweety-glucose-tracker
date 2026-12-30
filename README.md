# Sweety — Blood Glucose Tracker

Sweety is a full-stack web application where a diabetes patient can record up to 4 blood glucose readings per day (Morning fasting, After breakfast, After lunch, After dinner) and view daily, month-to-date, and previous-month reports.

Built with **Node.js + Express**, **PostgreSQL**, and **React (Vite)**.

---

## Features

### Required
- **Authentication**: Register and log in with `bcrypt`-hashed passwords and JWT authentication. Each user can only view, edit, or delete their own readings.
- **Readings CRUD**: Add, view, edit, and delete readings by date, time slot, and glucose value (`mg/dl`).
- **Validation (exact error messages in API and UI)**:
  - Missing value → `"Please enter a glucose value."`
  - Non-integer or outside 40–600 → `"Value must be between 40 and 600 mg/dl."`
  - Duplicate slot on the same date → `"You already have an After lunch reading for this date."`
  - More than 4 readings on the same date → `"You can add only 4 readings per day."`
  - Future date → `"Date cannot be in the future."`
- **Reports**:
  - **Daily**: Selected date — highest, lowest, average (rounded to 1 decimal), reading count, and list of readings with slot labels.
  - **Month-to-date**: 1st of the selected month through the selected date.
  - **Monthly**: Entire previous calendar month (handles year rollover and leap years).
  - Friendly empty state when no readings exist in a period.
- **Automated API Tests**: Jest + Supertest covering auth, validation rules, cross-user isolation, pagination, and report calculations.

### Bonus Included
- **Pagination** on `GET /readings?page=1&limit=20` (when `date` is omitted).
- **Line chart** (Recharts) showing daily average glucose trends for month-to-date and previous month.
- **Docker Compose** (`docker-compose.yml`) to start PostgreSQL locally.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express, `pg`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv` |
| Database | PostgreSQL (with `CHECK` and `UNIQUE` constraints) |
| Frontend | React 18, Vite, React Router, Recharts |
| Testing | Jest, Supertest |

---

## Screenshots

### Login & Sign Up
![Sweety Login Page](docs/screenshots/login.jpg)

### Dashboard
![Sweety Dashboard](docs/screenshots/dashboard.png)

### Validation Error
![Sweety Validation Error](docs/screenshots/validation-error.png)

### Reports & Glucose Trend
![Sweety Reports](docs/screenshots/reports.png)

### Profile
![Sweety Profile](docs/screenshots/profile.png)

---

## Prerequisites

- **Node.js** 18+ (tested on Node 20)
- **PostgreSQL** 14+ (or Docker Desktop to use `docker-compose.yml`)
- **npm** 9+

---

## Setup Instructions

### 1. Clone the repository and install dependencies

```bash
git clone https://github.com/kirankichu123/sweety-glucose-tracker.git
cd sweety-glucose-tracker

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure environment variables

Copy `.env.example` into `server/.env` (and optionally create `client/.env`):

```bash
# From the repository root
cp .env.example server/.env
```

Environment variables (`server/.env`):

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port for the Express API | `5000` |
| `DATABASE_URL` | PostgreSQL connection string for dev | `postgresql://postgres:postgres@localhost:5432/sweety` |
| `TEST_DATABASE_URL` | Separate PostgreSQL DB for Jest tests | `postgresql://postgres:postgres@localhost:5432/sweety_test` |
| `JWT_SECRET` | Secret key used to sign JWTs | `replace-with-a-long-random-string` |
| `JWT_EXPIRES_IN` | JWT expiration window | `7d` |
| `CLIENT_ORIGIN` | Allowed CORS origin(s) for React app | `http://localhost:5173` |

Client variable (`client/.env`, optional — defaults to `http://localhost:5000`):

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the Express API | `http://localhost:5000` |

### 3. Set up PostgreSQL databases

**Option A — Local PostgreSQL (`psql`)**

```sql
CREATE DATABASE sweety;
CREATE DATABASE sweety_test;
```

**Option B — Docker Compose**

```bash
docker compose up -d
docker exec -it sweety-postgres psql -U postgres -c "CREATE DATABASE sweety_test;"
```

### 4. Initialize schema and seed demo data

From `server/`:

```bash
npm run db:init
npm run db:seed
```

The seed script is idempotent — running it again will not duplicate readings.

---

## Running the App

### Start the API server (`server/`)

```bash
cd server
npm run dev     # watches for changes (Node --watch)
# or: npm start
```

Verify health: `GET http://localhost:5000/health` → `{ "status": "ok", "service": "sweety-api" }`

### Start the React client (`client/`)

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

### Run API tests (`server/`)

Make sure `sweety_test` exists and `TEST_DATABASE_URL` is set in `server/.env`:

```bash
cd server
npm test
```

> Safety guard: the test suite refuses to truncate any database whose URL does not contain `"test"`.

---

## Demo Account (from seed script)

| Field | Value |
|---|---|
| Name | Kiran |
| Email | `demo@sweety.app` |
| Password | `demo1234` |

The seed script populates readings across the **entire previous month** and **current month through today**, leaving today's **After dinner** slot open so you can test adding a 4th reading or triggering a duplicate slot error immediately.

---

## Database Schema

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE readings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  slot VARCHAR(30) NOT NULL CHECK (slot IN ('morning_fasting','after_breakfast','after_lunch','after_dinner')),
  value INTEGER NOT NULL CHECK (value BETWEEN 40 AND 600),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, reading_date, slot)
);
```

- The `UNIQUE (user_id, reading_date, slot)` constraint enforces **one reading per slot per day** (and therefore a maximum of 4 per day) at the database level as a safety net against race conditions.
- The API still validates first so users always receive friendly, exact error messages.
- An index on `(user_id, reading_date)` speeds up daily, month-to-date, and monthly report queries.

---

## API Reference

All `/readings` and `/reports` routes require `Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| `GET` | `/health` | Service health check |
| `POST` | `/auth/register` | Register (`name`, `email`, `password`) → returns `{ token, user }` |
| `POST` | `/auth/login` | Log in (`email`, `password`) → returns `{ token, user }` |
| `GET` | `/auth/me` | Return current authenticated user |
| `GET` | `/readings?date=YYYY-MM-DD` | List user's readings for the given date |
| `GET` | `/readings?page=1&limit=20` | Paginated history of user's readings (bonus) |
| `POST` | `/readings` | Create a reading (`date`, `slot`, `value`) |
| `PUT` | `/readings/:id` | Update own reading (`404` if missing or owned by another user) |
| `DELETE` | `/readings/:id` | Delete own reading (`404` if missing or owned by another user) |
| `GET` | `/reports/daily?date=YYYY-MM-DD` | Daily summary (`count`, `highest`, `lowest`, `average`) + readings list |
| `GET` | `/reports/month-to-date?date=YYYY-MM-DD` | 1st of selected month → selected date + `dailyPoints` |
| `GET` | `/reports/monthly?date=YYYY-MM-DD` | Full previous month + `dailyPoints` |

---

## Notes & Assumptions

### Assumptions
- **Date handling & timezone safety**: All dates are stored as PostgreSQL `DATE` and compared as `YYYY-MM-DD` strings. In `server/src/db/pool.js`, the `node-pg` type parser for OID `1082` (`DATE`) is overridden to return raw `'YYYY-MM-DD'` strings so readings never shift by a day in non-UTC timezones (e.g. IST UTC+5:30).
- **Future date check**: "Today" is evaluated in the server's local timezone as `YYYY-MM-DD`.
- **Slot keys & labels**: Internal keys are `morning_fasting`, `after_breakfast`, `after_lunch`, and `after_dinner`, mapped to display labels `Morning (fasting)`, `After breakfast`, `After lunch`, and `After dinner`.
- **Rule precedence**: If a user already has 4 readings on a date and tries to add another, the API returns `"You can add only 4 readings per day."`. If fewer than 4 exist and the chosen slot is already used, it returns `"You already have <a/an> <Slot> reading for this date."`.
- **Privacy on edit/delete**: Updating or deleting another user's reading ID returns `404` (rather than `403`) to avoid leaking whether that reading ID exists.
- **Glucose badge thresholds in UI**: Subtle status badges (`Low` < 70 mg/dl, `Elevated` ≥ 126 fasting / ≥ 180 post-meal) are informational only and not a medical diagnosis.

### What I would improve with more time
- Store each user's IANA timezone so "cannot be in the future" matches the patient's local clock even when deployed on a UTC server.
- Add React Testing Library tests for the reading form and report empty states.
- Add rate limiting on `/auth/login` and `/auth/register`, plus structured request logging.
- Add CSV/PDF export for sharing monthly reports with a doctor.
- Add optional Dockerfiles for `server/` and `client/` alongside `docker-compose.yml`, and CI checks (GitHub Actions) running tests and build on every push.
