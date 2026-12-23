import { CLINIC, TREATMENTS } from "@/lib/physio/content";
import { getDb } from "@/lib/physio/server/db";
import { emailAlert } from "@/lib/physio/server/notify";
import { isOwner, mode, scopeFor } from "@/lib/physio/server/session";

export const dynamic = "force-dynamic";

const toBooking = (r: Record<string, unknown>) => ({
  id: String(r.id),
  ref: String(r.ref),
  service: String(r.service),
  day: String(r.day),
  time: String(r.time),
  name: String(r.name),
  phone: String(r.phone),
  note: r.note ? String(r.note) : undefined,
  email: r.email ? String(r.email) : undefined,
  remindedAt: r.reminded_at ? new Date(String(r.reminded_at)).getTime() : undefined,
  reviewAskedAt: r.review_asked_at ? new Date(String(r.review_asked_at)).getTime() : undefined,
  lang: r.lang === "ar" ? "ar" : "en",
  source: String(r.source),
  status: String(r.status),
  seen: Boolean(r.seen),
  createdAt: new Date(String(r.created_at)).getTime(),
});

// Clinic mode: only the owner can list everything. Demo mode: each visitor lists their own test bookings.
export async function GET() {
  const db = await getDb();
  if (!db) return Response.json({ error: "not_configured" }, { status: 503 });
  if (mode() === "clinic" && !(await isOwner())) return Response.json({ error: "unauthorized" }, { status: 401 });
  const scope = await scopeFor();
  const r = await db("select * from physio_bookings where clinic = $1 order by day, time limit 500", [scope]);
  return Response.json({ bookings: r.rows.map(toBooking) });
}

export async function POST(req: Request) {
  const db = await getDb();
  if (!db) return Response.json({ error: "not_configured" }, { status: 503 });
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b || typeof b !== "object") return Response.json({ error: "bad_request" }, { status: 400 });
  if (typeof b.hp === "string" && b.hp) return Response.json({ ok: true }); // honeypot: silently drop bots
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const id = str(b.id, 40);
  const ref = str(b.ref, 12);
  const service = str(b.service, 30);
  const day = str(b.day, 10);
  const time = str(b.time, 5);
  const name = str(b.name, 80);
  const phone = str(b.phone, 20).replace(/[\s\-()]/g, "");
  const note = str(b.note, 300) || null;
  const emailRaw = str(b.email, 120);
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailRaw) ? emailRaw : null;
  const lang = b.lang === "ar" ? "ar" : "en";
  const source = b.source === "assistant" ? "assistant" : "website";
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(id) || !new RegExp(`^${CLINIC.refPrefix}-[A-Z0-9]{4}$`).test(ref)) return Response.json({ error: "bad_request" }, { status: 400 });
  if (!TREATMENTS.some((t) => t.id === service) || !/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return Response.json({ error: "bad_request" }, { status: 400 });
  if (name.length < 2 || !/^\+?\d{7,15}$/.test(phone)) return Response.json({ error: "bad_request" }, { status: 400 });
  const scope = await scopeFor();
  // Simple abuse limit: at most 15 new bookings per scope per hour.
  const recent = await db("select count(*)::int as n from physio_bookings where clinic = $1 and created_at > now() - interval '1 hour'", [scope]);
  if (Number(recent.rows[0]?.n) >= 15) return Response.json({ error: "rate_limited" }, { status: 429 });
  try {
    const ins = await db(
      "insert into physio_bookings (id, clinic, ref, service, day, time, name, phone, note, lang, source, email) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) on conflict (id) do nothing returning *",
      [id, scope, ref, service, day, time, name, phone, note, lang, source, email],
    );
    const row = ins.rows[0];
    if (row && mode() === "clinic") await emailAlert({ ref, service, day, time, name, phone, note });
    if (mode() === "demo") await db("delete from physio_bookings where clinic like 'demo:%' and created_at < now() - interval '7 days'");
    return Response.json({ ok: true, booking: row ? toBooking(row) : undefined });
  } catch (e) {
    if (String((e as Error).message).includes("physio_slot_uq")) return Response.json({ error: "slot_taken" }, { status: 409 });
    console.error("physio booking insert failed", e);
    return Response.json({ error: "server_error" }, { status: 500 });
  }
}
