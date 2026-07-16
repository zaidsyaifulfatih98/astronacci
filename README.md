# Airline Voucher Seat Assignment

A web application for airline crew to randomly assign 3 unique voucher seats
per flight, built with **React + TypeScript** (frontend) and **Node.js +
TypeScript + Express** (backend), using SQLite for persistence.

## Project Structure

```
project/
├── frontend/            # React + TypeScript (Vite) application
├── backend/             # Node.js + TypeScript (Express) server with SQLite
└── README.md
```

## Prerequisites

- [Node.js](https://nodejs.org/) **v22.5 or newer** (the backend uses the
  built-in `node:sqlite` module — no native build tools required). Tested
  with Node v24.
- npm (bundled with Node.js)

## 1. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in a separate terminal)
cd frontend
npm install
```

## 2. Run the backend

```bash
cd backend
npm run dev
```

The API server starts on **http://localhost:4000** and creates a
`vouchers.db` SQLite file in the `backend/` folder on first run.

- `PORT` — override the listening port (default `4000`)
- `DB_PATH` — override the SQLite file location

To run a production build instead:

```bash
npm run build
npm start
```

## 3. Run the frontend

```bash
cd frontend
npm run dev
```

The app starts on **http://localhost:5173** (Vite's default port) and talks
to the backend at `http://localhost:4000` by default.

To point the frontend at a different backend URL, copy `.env.example` to
`.env` and set `VITE_API_BASE_URL`.

## 4. Using the app

1. Open http://localhost:5173.
2. Fill in Crew Name, Crew ID, Flight Number, Flight Date (`DD-MM-YYYY`) and
   Aircraft Type.
3. Click **Generate Vouchers**.
   - If no vouchers exist yet for that flight/date, 3 random unique seats are
     generated, persisted, and displayed.
   - If vouchers already exist for that flight/date, an error message is
     shown instead.

## API

### `POST /api/check`

```json
// Request
{ "flightNumber": "GA102", "date": "2025-07-12" }

// Response
{ "exists": true }
```

### `POST /api/generate`

```json
// Request
{
  "name": "Sarah",
  "id": "98123",
  "flightNumber": "ID102",
  "date": "2025-07-12",
  "aircraft": "Airbus 320"
}

// Response
{ "success": true, "seats": ["3B", "7C", "14D"] }
```

Errors are returned as:

```json
{ "error": { "code": "VOUCHER_ALREADY_EXISTS", "message": "..." } }
```

with an appropriate HTTP status code (`400` validation errors, `409`
duplicate assignment, `404` unknown route, `500` unexpected errors).

## Seat Layouts

| Aircraft Type   | Rows | Seat Letters       |
| --------------- | ---- | ------------------ |
| ATR              | 1–18 | A, C, D, F          |
| Airbus 320       | 1–32 | A, B, C, D, E, F    |
| Boeing 737 Max   | 1–32 | A, B, C, D, E, F    |

## Database

SQLite database `vouchers.db`, table `vouchers`, with a unique index on
`(flight_number, flight_date)` to prevent duplicate voucher assignments at
the database level (in addition to the `/api/check` step and the explicit
duplicate check in `/api/generate`).
