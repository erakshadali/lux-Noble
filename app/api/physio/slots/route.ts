import { getDb } from "@/lib/physio/server/db";
import { scopeFor } from "@/lib/physio/server/session";

export const dynamic = "force-dynamic";

// Taken times only (no names or phones), so patients never see each other's data.
export async function GET() {
  const db = await getDb();
  if (!db) return Response.json({ taken: [] }, { status: 503 });
  const scope = await scopeFor();
  const r = await db("select day, time from physio_bookings where clinic = $1 and status <> 'cancelled' and day >= to_char(now() - interval '1 day', 'YYYY-MM-DD')", [scope]);
  return Response.json({ taken: r.rows.map((x) => `${x.day}|${x.time}`) });
}
