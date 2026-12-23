import { TREATMENTS } from "@/lib/physio/content";
import { getDb } from "@/lib/physio/server/db";
import { leadAlert } from "@/lib/physio/server/notify";
import { isOwner, mode, scopeFor } from "@/lib/physio/server/session";

export const dynamic = "force-dynamic";

// Call-back requests from the chat. Clinic mode: only the owner can read them. Demo mode: each visitor sees their own.
export async function GET() {
  const db = await getDb();
  if (!db) return Response.json({ error: "not_configured" }, { status: 503 });
  if (mode() === "clinic" && !(await isOwner())) return Response.json({ error: "unauthorized" }, { status: 401 });
  const r = await db("select * from physio_leads where clinic = $1 order by created_at desc limit 100", [await scopeFor()]);
  return Response.json({
    leads: r.rows.map((x) => ({ id: Number(x.id), name: String(x.name), phone: String(x.phone), service: x.service ? String(x.service) : "", note: x.note ? String(x.note) : "", createdAt: new Date(String(x.created_at)).getTime() })),
  });
}

export async function POST(req: Request) {
  const db = await getDb();
  if (!db) return Response.json({ error: "not_configured" }, { status: 503 });
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b || typeof b !== "object") return Response.json({ error: "bad_request" }, { status: 400 });
  if (typeof b.hp === "string" && b.hp) return Response.json({ ok: true }); // honeypot: silently drop bots
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const name = str(b.name, 80);
  const phone = str(b.phone, 20).replace(/[\s\-()]/g, "");
  if (name.length < 2 || !/^\+?\d{7,15}$/.test(phone)) return Response.json({ error: "bad_request" }, { status: 400 });
  const service = TREATMENTS.some((t) => t.id === b.service) ? String(b.service) : null;
  const note = str(b.note, 300) || null;
  const scope = await scopeFor();
  const recent = await db("select count(*)::int as n from physio_leads where clinic = $1 and created_at > now() - interval '1 hour'", [scope]);
  if (Number(recent.rows[0]?.n) >= (mode() === "clinic" ? 30 : 5)) return Response.json({ error: "rate_limited" }, { status: 429 });
  await db("insert into physio_leads (clinic, name, phone, service, note, lang) values ($1,$2,$3,$4,$5,$6)", [scope, name, phone, service, note, b.lang === "ar" ? "ar" : "en"]);
  if (mode() === "clinic") await leadAlert({ name, phone, service, note });
  else await db("delete from physio_leads where clinic like 'demo:%' and created_at < now() - interval '7 days'");
  return Response.json({ ok: true });
}
