# Amana backend: setup (one clinic = one deployment)

Modes (env vars):
- Nothing set: browser-only demo (as before). Safe default.
- `DATABASE_URL` set, no `AMANA_MODE`: **demo mode**. Bookings saved in the database, each visitor sees only their own (cookie), old ones auto-deleted after 7 days.
- `AMANA_MODE=clinic` + `DATABASE_URL` + `AMANA_OWNER_PASSWORD` + `AMANA_SESSION_SECRET` (32+ random chars): **real clinic**. Patients can book; only the owner (password) can read the list; slots show real availability only.
- Optional email alert on each new booking (clinic mode): `RESEND_API_KEY`, `ALERT_EMAIL`, `ALERT_FROM`.

Local test: `AMANA_MODE=clinic AMANA_OWNER_PASSWORD=x AMANA_SESSION_SECRET=... npx next dev` (uses an embedded Postgres in `.data/`, no account needed).
Production Postgres: Neon or Supabase connection string in `DATABASE_URL`. Table is created automatically.
Dashboard alert: in the open dashboard a banner and refresh every 15s show new bookings.

## Reminders and Google review requests

FREE (included, no keys): the dashboard shows a "To do today" box.
- Reminder: any booking today or tomorrow that is new/confirmed and not yet reminded. One tap opens WhatsApp to the patient with the message ready (English or Arabic, in the language they booked in); it is marked as sent.
- Review request: when you set a booking to Done, it appears with an "Ask for review" button that opens WhatsApp with the clinic's Google review link.
- Set the clinic's real review link in `CLINIC.reviewUrl` (lib/amana/content.ts), format https://search.google.com/local/writereview?placeid=PLACE_ID.

AUTOMATIC (paid add-on, only when the clinic agrees; the daily job is /api/amana/cron, `vercel.json` runs it at 05:00 UTC; it only acts when AMANA_MODE=clinic and CRON_SECRET is set):
- Email: `RESEND_API_KEY` + `ALERT_FROM` (patient email is an optional field in the booking form). Free tier of Resend covers small clinics.
- WhatsApp Cloud API (Meta; per-conversation fees; needs a verified business and approved templates whose body has ONE variable = the message): `WA_TOKEN`, `WA_PHONE_ID`, `WA_TEMPLATE_REMINDER`, `WA_TEMPLATE_REVIEW`, optional `WA_TEMPLATE_LANG_EN`/`WA_TEMPLATE_LANG_AR`.
- `CLINIC_TZ` (default Asia/Muscat) decides what "tomorrow" means.
- Status: the email and WhatsApp senders are written but NOT tested with real keys yet.
