import { aiEnabled, askModel, type ChatMsg } from "@/lib/amana/server/ai";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

// Light protection for the free AI quota: per visitor and per day.
const perIp = new Map<string, number[]>();
let dayKey = "";
let dayCount = 0;
const DAILY_CAP = Number(process.env.AMANA_AI_DAILY_CAP || 800);

// GET tells the browser whether the AI is switched on (otherwise the chat keeps using its built-in rules).
export async function GET() {
  return Response.json({ ai: aiEnabled() });
}

export async function POST(req: Request) {
  if (!aiEnabled()) return Response.json({ error: "ai_off" }, { status: 404 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recent = (perIp.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= 20) return Response.json({ error: "slow_down" }, { status: 429 });
  const today = new Date().toISOString().slice(0, 10);
  if (dayKey !== today) { dayKey = today; dayCount = 0; }
  if (dayCount >= DAILY_CAP) return Response.json({ error: "busy" }, { status: 429 });

  const body = (await req.json().catch(() => null)) as { messages?: unknown; lang?: unknown } | null;
  if (!body || !Array.isArray(body.messages)) return Response.json({ error: "bad_input" }, { status: 400 });
  const msgs: ChatMsg[] = [];
  for (const m of body.messages.slice(-8)) {
    const r = (m as { role?: unknown }).role;
    const c = (m as { content?: unknown }).content;
    if ((r !== "user" && r !== "assistant") || typeof c !== "string" || !c.trim()) continue;
    msgs.push({ role: r, content: c.trim().slice(0, 500) });
  }
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return Response.json({ error: "bad_input" }, { status: 400 });

  perIp.set(ip, [...recent, now]);
  dayCount++;
  try {
    const reply = await askModel(msgs, body.lang === "ar" ? "ar" : "en");
    return Response.json({ reply });
  } catch {
    return Response.json({ error: "ai_failed" }, { status: 502 });
  }
}
