# Amana backend: setup (one clinic = one deployment)

Modes (env vars):
- Nothing set: browser-only demo (as before). Safe default.
- `DATABASE_URL` set, no `AMANA_MODE`: **demo mode**. Bookings saved in the database, each visitor sees only their own (cookie), old ones auto-deleted after 7 days.
- `AMANA_MODE=clinic` + `DATABASE_URL` + `AMANA_OWNER_PASSWORD` + `AMANA_SESSION_SECRET` (32+ random chars): **real clinic**. Patients can book; only the owner (password) can read the list; slots show real availability only.
- Optional email alert on each new booking (clinic mode): `RESEND_API_KEY`, `ALERT_EMAIL`, `ALERT_FROM`.

Local test: `AMANA_MODE=clinic AMANA_OWNER_PASSWORD=x AMANA_SESSION_SECRET=... npx next dev` (uses an embedded Postgres in `.data/`, no account needed).
Production Postgres: Neon or Supabase connection string in `DATABASE_URL`. Table is created automatically.
Dashboard alert: in the open dashboard a banner and refresh every 15s show new bookings.
