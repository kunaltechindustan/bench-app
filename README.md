# Bench App

A small expense tracker: track spending, see it on a dashboard, manage your account.

## Run

```bash
npm install
npm start
```

Open http://localhost:3000.

The SQLite database is created in `data/app.db` on first start and filled with demo data.
Delete the `data/` folder to start again from a clean demo state.

## Demo accounts

| Email | Password |
|---|---|
| demo@bench.test | Demo@12345 |
| alex@bench.test | Alex@12345 |

## Project layout

- `src/server.ts` – Express app and routes
- `src/db.ts` – database schema and demo data
- `src/lib/` – password hashing and sessions
- `src/routes/` – API routes
- `public/` – pages, scripts and styles
