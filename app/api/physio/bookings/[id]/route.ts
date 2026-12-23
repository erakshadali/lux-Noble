import { getDb } from "@/lib/physio/server/db";
import { isOwner, mode, scopeFor } from "@/lib/physio/server/session";

export const dynamic = "force-dynamic";

const STATUSES = ["new", "confirmed", "done", "noshow", "cancelled"];

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const db = await getDb();
  if (!db) return Response.json({ error: "not_configured" }, { status: 503 });
  if (mode() === "clinic" && !(await isOwner())) return Response.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const b = (await req.json().catch(() => ({}))) as { status?: unknown; seen?: unknown; mark?: unknown };
  const scope = await scopeFor();
  if (typeof b.status === "string" && STATUSES.includes(b.status)) {
    try {
      await db("update physio_bookings set status = $1, seen = true where id = $2 and clinic = $3", [b.status, id, scope]);
    } catch {
      return Response.json({ error: "slot_taken" }, { status: 409 });
    }
  } else if (b.mark === "reminded") {
    await db("update physio_bookings set reminded_at = now() where id = $1 and clinic = $2", [id, scope]);
  } else if (b.mark === "review") {
    await db("update physio_bookings set review_asked_at = now() where id = $1 and clinic = $2", [id, scope]);
  } else if (b.seen === true) {
    await db("update physio_bookings set seen = true where id = $1 and clinic = $2", [id, scope]);
  } else return Response.json({ error: "bad_request" }, { status: 400 });
  return Response.json({ ok: true });
}
