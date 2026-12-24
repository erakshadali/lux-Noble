# New clinic: the one-clinic setup kit

Goal: a paying clinic gets its own live site (booking, AI chat, dashboard, reminders, monthly report) in about an hour of your work.

## 1. Collect from the clinic (send them this list on WhatsApp)
- Clinic name in English and Arabic, company name (for the footer)
- WhatsApp number patients should use, and the city
- Opening hours for each day
- The treatments they offer and the starting price of each (we offer: checkup, whitening, fillings, rootcanal, braces, implants, kids, emergency)
- Their Google Maps link and their **Google review link** (Google Business Profile > "Ask for reviews" > copy link)
- Google rating and number of reviews (from their Google listing)
- Who will log in (one password for the owner/reception)

## 2. Create the clinic
1. Copy `scripts/clinic-intake.template.json`, fill in the clinic's details.
2. Run: `node scripts/new-clinic.mjs path/to/their-intake.json`
   - It checks every field and tells you exactly what to fix.
   - It writes `lib/amana/clinics/<slug>.ts` and registers it.
   - It creates `.clinic-secrets/<slug>.env` with the owner password and keys (git-ignored). Never paste these in chat or commit them.
3. Test locally: `NEXT_PUBLIC_CLINIC=<slug> npx next dev`, open `http://localhost:3000/`.

## 3. Go live (own Vercel project + own database per clinic)
1. `git add lib/amana/clinics && git commit && git push`
2. New Vercel project from the same repo, named after the clinic.
3. Add a free database: `vercel integration add neon --name <slug>-db`
4. Add the variables from `.clinic-secrets/<slug>.env` to the project (Production): NEXT_PUBLIC_CLINIC, AMANA_MODE, AMANA_OWNER_PASSWORD, AMANA_SESSION_SECRET, CRON_SECRET.
5. Optional (clinic pays): RESEND_API_KEY + ALERT_EMAIL + ALERT_FROM for email alerts/reminders; WhatsApp Cloud API keys for automatic WhatsApp (see docs-amana-backend.md).
6. Deploy, make a test booking, log in at `/dashboard`, check `/report`.
7. Send the owner the site link; send the password in a separate message.
8. Add their domain in Vercel when they have one.

## What changes automatically on a real clinic site
- No demo banner, no "sample" wording, search engines allowed.
- Clean addresses: `domain.com/book`, `/dashboard`, `/report`.
- Only the treatments they listed, at their prices; currency, time zone, date format and phone hint follow their country (OM, QA, KW, SA, BH, AE).
- Booking references use their own 3-letter prefix; their bookings are stored under their own name.
- The sales guide page (`/overview`) is hidden.

## Known limits (be honest with clients)
- Treatment descriptions and "what to expect" texts are the standard ones; only prices, names offered and visit length change per clinic.
- The AI assistant follows fixed rules using the clinic's data; it is not a free-form AI model yet.
- The clinic's Vercel project also contains the other demo pages of the repo (not linked from the clinic site).

---

# New PHYSIOTHERAPY clinic (same kit, physio template)

Same idea as the dental kit, but for the physio site (`/physio-demo`, Motion Physio template).

1. Collect the same details from the clinic (name EN/AR, company name, WhatsApp, city, hours, Google Maps + review links, rating/reviews). Treatments for physio: `assessment, back, neck, sports, postop, manual, neuro, kids` (only list what they offer, with their starting price and visit minutes).
2. Copy `scripts/physio-intake.template.json`, fill it in, then run: `node scripts/new-physio-clinic.mjs path/to/intake.json`
   - Checks every field, writes `lib/physio/clinics/<slug>.ts`, registers it in `lib/physio/clinics/index.ts`, creates `.clinic-secrets/<slug>.env` (git-ignored; never paste in chat).
3. Test locally (load the secrets file first): `NEXT_PUBLIC_PHYSIO_CLINIC=<slug> npx next dev`, open `http://localhost:3000/`. The site is served at the root (`/book`, `/dashboard`, `/report`), no demo banner or "sample" wording, search engines allowed, `/overview` hidden.
4. Go live exactly like the dental kit (own Vercel project + own Neon database). Environment variables: `NEXT_PUBLIC_PHYSIO_CLINIC`, `AMANA_MODE=clinic`, `AMANA_OWNER_PASSWORD`, `AMANA_SESSION_SECRET`, `CRON_SECRET` (from the secrets file), optional `AMANA_AI_KEY` (AI chat), `RESEND_API_KEY` + `ALERT_EMAIL` + `ALERT_FROM`. Daily reminders/review requests run from `/api/physio/cron` (05:10 UTC, see vercel.json).
5. Hand over the link and send the owner password in a separate message. Move paying clinics off Vercel Hobby (Hobby is non-commercial).

Tested 2026-12-24 with a throwaway clinic: all pages 200, booking saved, double booking refused (409), owner login works, wrong password refused.
