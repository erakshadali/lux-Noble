import { endOwnerSession } from "@/lib/physio/server/session";

export const dynamic = "force-dynamic";

export async function POST() {
  await endOwnerSession();
  return Response.json({ ok: true });
}
