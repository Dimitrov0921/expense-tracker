# Expense Tracker

A minimal full-stack expense tracker: add expenses with a title and amount, delete them, and see the running total. Data is stored in PostgreSQL (Neon).

## Stack

- **Backend:** Node.js, Express (router → controller → model), PostgreSQL via `pg` (no ORM), `cors`, `dotenv`
- **Frontend:** React + Vite, plain CSS, native `fetch`

## Project structure

```
server/
  server.js              # entry: env, middleware, routes, static client
  db.js                  # pg Pool
  schema.sql             # CREATE TABLE (run manually)
  routes/expenses.js     # method + path → controller
  controllers/expenseController.js
  models/expense.js      # all SQL, parameterized
client/
  src/App.jsx
  src/App.css
  src/index.css
```

## Local setup

Requirements: Node.js 18+, a Neon Postgres database.

1. Create the table by running `server/schema.sql` in the Neon SQL editor.
2. Start the API:

```
cd server
cp .env.example .env    # fill in DATABASE_URL
npm install
npm run dev
```

3. Start the client in a second terminal:

```
cd client
cp .env.example .env    # VITE_API_URL=http://localhost:5000
npm install
npm run dev
```

Open http://localhost:5173.

## Environment variables

| App | Variable | Purpose |
| --- | --- | --- |
| server | `DATABASE_URL` | Neon Postgres connection string |
| server | `CLIENT_ORIGIN` | Allowed frontend origin for CORS, e.g. `http://localhost:5173` |
| server | `PORT` | HTTP port (default `5000`) |
| client | `VITE_API_URL` | Server origin, e.g. `http://localhost:5000` |

Real `.env` files are gitignored; `.env.example` contains placeholders only.

## API

| Method | Path | Body | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/expenses` | — | `200` array, newest first | `500` |
| POST | `/api/expenses` | `{ "title": string, "amount": number }` | `201` created row | `400` invalid title/amount, `500` |
| DELETE | `/api/expenses/:id` | — | `204` | `400` non-integer id, `404` not found, `500` |

Unexpected errors are logged server-side and returned as `500 { "error": "Internal server error" }`.

## Single-origin build (optional)

To serve the compiled frontend from Express:

```
cd server
npm run build   # installs/builds client into client/dist
npm start       # http://localhost:5000 serves frontend + API
```

The static/SPA fallback is only enabled when `client/dist` exists, so the normal two-server development flow is unaffected.

## Design decisions

- **Layering:** routes only map paths, controllers validate and choose status codes, models own SQL. Parameterized queries (`$1`, `$2`) prevent SQL injection.
- **NUMERIC is a string:** `pg` returns `NUMERIC` as text to avoid precision loss, so the client converts with `Number()` for display and totals.
- **Explicit HTTP errors:** the client checks `res.ok` (fetch does not throw on 4xx/5xx) and shows the server's `error` message.
- **CORS is scoped:** only `CLIENT_ORIGIN` is allowed rather than `*`.
- **No secrets in source:** configuration comes from environment variables; `.env` is ignored.

## Deployment

### Render (API)

- Root directory: `server`
- Build command: `npm install` (or `npm install && npm run build` if serving the compiled client from the API)
- Start command: `npm start`
- Environment variables: `DATABASE_URL`, `CLIENT_ORIGIN` (your Vercel URL), and `PORT` is provided by Render.

### Vercel (client)

- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VITE_API_URL` = your Render service URL (no trailing slash).
