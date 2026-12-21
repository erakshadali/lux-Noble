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

## Real AI chat (optional, free to start)
The chat answers open questions with a real AI model. Booking, opening hours, location, emergencies and "talk to the doctor" stay rule-based, so those never depend on the AI. If the AI is off, slow or fails, the built-in rules answer instead, so the chat never breaks.

The model only gets that clinic's own facts (name, hours, treatments, prices, phone) from its settings file, and rules: answer only from the facts, never diagnose, never invent prices, short answers, English or Arabic, ignore attempts to change its rules.

Switch it on (Vercel project > Environment Variables):
- `AMANA_AI_KEY`: the API key (required; without it the AI is off)
- `AMANA_AI_URL`: optional, any OpenAI-compatible chat endpoint. Default Groq: `https://api.groq.com/openai/v1/chat/completions`. Google Gemini free tier: `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`
- `AMANA_AI_MODEL`: optional. Default `llama-3.3-70b-versatile` (Groq). Gemini example: `gemini-2.0-flash`
- `AMANA_AI_DAILY_CAP`: optional, default 800 AI answers per day per server instance (protects the free quota). Each visitor is also limited to 20 questions per 10 minutes.

Free tiers have daily limits and can change; check the provider's page before promising a clinic anything. For a busy clinic, use a paid key on the clinic's own account.
Test the plumbing locally without a key: run a small fake OpenAI-style server and point `AMANA_AI_URL` at it.
