import { reminderText, reviewText, CLINIC, type Lang } from "@/lib/physio/content";
import { getDb } from "@/lib/physio/server/db";
import { mode } from "@/lib/physio/server/session";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Daily automatic follow-ups for a REAL clinic (AMANA_MODE=clinic). Free for the demo: it does nothing there.
// Paid channels, each only active when its keys are set:
//  - Email (Resend): RESEND_API_KEY + ALERT_FROM. Needs the patient's email (optional field in the booking form).
//  - WhatsApp Cloud API (Meta, per-conversation fees, needs approved templates): WA_TOKEN, WA_PHONE_ID,
//    WA_TEMPLATE_REMINDER, WA_TEMPLATE_REVIEW (each template body takes one variable: the full message text), WA_TEMPLATE_LANG_EN / WA_TEMPLATE_LANG_AR.
// Secured by CRON_SECRET (Vercel sends it as a Bearer token).

type Row = { id: string; name: string; phone: string; email: string | null; day: string; time: string; service: string; lang: string };

async function sendEmail(to: string, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !process.env.ALERT_FROM) return false;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.ALERT_FROM, to: [to], subject, text }),
  }).catch(() => null);
  return !!r?.ok;
}

async function sendWhatsApp(phone: string, template: string | undefined, lang: Lang, text: string) {
  const { WA_TOKEN, WA_PHONE_ID } = process.env;
  if (!WA_TOKEN || !WA_PHONE_ID || !template) return false;
  const code = (lang === "ar" ? process.env.WA_TEMPLATE_LANG_AR : process.env.WA_TEMPLATE_LANG_EN) || (lang === "ar" ? "ar" : "en");
  const r = await fetch(`https://graph.facebook.com/v21.0/${WA_PHONE_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${WA_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone.replace(/\D/g, ""),
      type: "template",
      template: { name: template, language: { code }, components: [{ type: "body", parameters: [{ type: "text", text }] }] },
    }),
  }).catch(() => null);
  return !!r?.ok;
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ error: "unauthorized" }, { status: 401 });
  if (mode() !== "clinic") return Response.json({ skipped: "not a clinic deployment" });
  const db = await getDb();
  if (!db) return Response.json({ skipped: "no database" });
  const tz = process.env.CLINIC_TZ || CLINIC.tz;
  const fmt = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(d);
  const tomorrow = fmt(new Date(Date.now() + 86400000));
  let reminders = 0, reviews = 0;

  const due = (await db("select id,name,phone,email,day,time,service,lang from physio_bookings where clinic=$2 and day=$1 and status in ('new','confirmed') and reminded_at is null", [tomorrow, CLINIC.slug])).rows as unknown as Row[];
  for (const b of due) {
    const lang: Lang = b.lang === "ar" ? "ar" : "en";
    const text = reminderText({ ...b, lang });
    const ok = (b.email && (await sendEmail(b.email, `Appointment reminder - ${CLINIC.name}`, text))) || (await sendWhatsApp(b.phone, process.env.WA_TEMPLATE_REMINDER, lang, text));
    if (ok) { await db("update physio_bookings set reminded_at=now() where id=$1", [b.id]); reminders++; }
  }

  const done = (await db("select id,name,phone,email,day,time,service,lang from physio_bookings where clinic=$1 and status='done' and review_asked_at is null and day >= to_char(now() - interval '14 days','YYYY-MM-DD')", [CLINIC.slug])).rows as unknown as Row[];
  for (const b of done) {
    const lang: Lang = b.lang === "ar" ? "ar" : "en";
    const text = reviewText({ ...b, lang });
    const ok = (b.email && (await sendEmail(b.email, `Thank you for visiting ${CLINIC.name}`, text))) || (await sendWhatsApp(b.phone, process.env.WA_TEMPLATE_REVIEW, lang, text));
    if (ok) { await db("update physio_bookings set review_asked_at=now() where id=$1", [b.id]); reviews++; }
  }
  return Response.json({ reminders, reviews, checked: due.length + done.length });
}
