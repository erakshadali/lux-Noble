import { getDb } from "@/lib/amana/server/db";
import { clinicConfigured, isOwner, mode } from "@/lib/amana/server/session";

export const dynamic = "force-dynamic";

// Tells the browser whether the shared database is on, which mode it is in, and whether the owner is logged in.
export async function GET() {
  const db = await getDb();
  if (!db) return Response.json({ mode: "off", authed: false });
  const m = mode();
  if (m === "clinic" && !clinicConfigured()) return Response.json({ mode: "off", authed: false });
  return Response.json({ mode: m, authed: m === "demo" ? true : await isOwner() });
}
