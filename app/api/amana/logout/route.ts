import { endOwnerSession } from "@/lib/amana/server/session";

export const dynamic = "force-dynamic";

export async function POST() {
  await endOwnerSession();
  return Response.json({ ok: true });
}
