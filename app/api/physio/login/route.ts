import { checkPassword, clinicConfigured, mode, startOwnerSession } from "@/lib/physio/server/session";

export const dynamic = "force-dynamic";

const fails = new Map<string, { n: number; t: number }>();

export async function POST(req: Request) {
  if (mode() !== "clinic" || !clinicConfigured()) return Response.json({ error: "not_enabled" }, { status: 404 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const f = fails.get(ip);
  if (f && f.n >= 8 && Date.now() - f.t < 15 * 60_000) return Response.json({ error: "too_many_attempts" }, { status: 429 });
  const body = (await req.json().catch(() => ({}))) as { password?: unknown };
  if (typeof body.password !== "string" || !checkPassword(body.password)) {
    fails.set(ip, { n: (f && Date.now() - f.t < 15 * 60_000 ? f.n : 0) + 1, t: Date.now() });
    return Response.json({ error: "wrong_password" }, { status: 401 });
  }
  fails.delete(ip);
  await startOwnerSession();
  return Response.json({ ok: true });
}
