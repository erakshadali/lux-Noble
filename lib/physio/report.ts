import type { Booking } from "./bookings";
import { CLINIC, HOURS, TREATMENTS, treatmentById } from "./content";

// Monthly report numbers, all computed from the clinic's own bookings. No invented figures.
export type Report = {
  month: string; // YYYY-MM
  received: number; // appointments in this month (any status)
  cancelled: number;
  completed: number;
  noShows: number;
  pending: number; // new or confirmed, not yet marked
  afterHours: number; // requests made while the clinic was closed
  viaAssistant: number;
  viaWebsite: number;
  reminders: number;
  reviewAsks: number;
  noShowRate: number | null; // % of visits that were marked done or no-show
  estValue: number; // OMR, sum of "from" prices of completed visits
  topTreatments: { id: string; n: number }[];
  byWeekday: number[]; // Sun..Sat
  prevReceived: number | null;
};

const TZ = CLINIC.tz;

// UTC timestamp for a wall-clock time in the clinic's timezone.
function zonedToUtc(y: number, mo: number, d: number, h: number, mi: number): number {
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(guess));
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return guess - (Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute")) - guess);
}

export const monthOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
export function shiftMonth(m: string, by: number) {
  const [y, mo] = m.split("-").map(Number);
  return monthOf(new Date(y, mo - 1 + by, 1));
}

// Was the clinic closed at this moment (clinic local time)?
export function wasClosed(ms: number): boolean {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date(ms));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  const mins = (Number(get("hour")) % 24) * 60 + Number(get("minute"));
  return !(HOURS[dow] ?? []).some(([s, e]) => mins >= s && mins < e);
}

export function buildReport(all: Booking[], month: string): Report {
  const inMonth = (b: Booking, m: string) => b.day.startsWith(m);
  const rows = all.filter((b) => inMonth(b, month));
  const st = (b: Booking) => b.status ?? "new";
  const done = rows.filter((b) => st(b) === "done");
  const noShows = rows.filter((b) => st(b) === "noshow").length;
  const counts = new Map<string, number>();
  rows.filter((b) => st(b) !== "cancelled").forEach((b) => counts.set(b.service, (counts.get(b.service) ?? 0) + 1));
  const byWeekday = [0, 0, 0, 0, 0, 0, 0];
  rows.filter((b) => st(b) !== "cancelled").forEach((b) => {
    const [y, m, d] = b.day.split("-").map(Number);
    byWeekday[new Date(y, m - 1, d).getDay()]++;
  });
  const prev = all.filter((b) => inMonth(b, shiftMonth(month, -1)));
  return {
    month,
    received: rows.length,
    cancelled: rows.filter((b) => st(b) === "cancelled").length,
    completed: done.length,
    noShows,
    pending: rows.filter((b) => st(b) === "new" || st(b) === "confirmed").length,
    afterHours: rows.filter((b) => b.createdAt && wasClosed(b.createdAt)).length,
    viaAssistant: rows.filter((b) => b.source === "assistant").length,
    viaWebsite: rows.filter((b) => b.source !== "assistant").length,
    reminders: rows.filter((b) => b.remindedAt).length,
    reviewAsks: rows.filter((b) => b.reviewAskedAt).length,
    noShowRate: done.length + noShows > 0 ? Math.round((noShows / (done.length + noShows)) * 100) : null,
    estValue: done.reduce((s, b) => s + (treatmentById(b.service)?.from ?? 0), 0),
    topTreatments: [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, n]) => ({ id, n })),
    byWeekday,
    prevReceived: prev.length ? prev.length : null,
  };
}

// Clearly labelled sample data so the report can be shown before a clinic has real bookings.
export function sampleBookings(month: string): Booking[] {
  const out: Booking[] = [];
  const [y, m] = month.split("-").map(Number);
  const ids = TREATMENTS.map((t) => t.id);
  const weights = [5, 3, 4, 2, 2, 1, 3, 1];
  const pool = ids.flatMap((id, i) => Array(weights[i] ?? 1).fill(id));
  let seed = y * 100 + m;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 44; i++) {
    const d = 1 + Math.floor(rnd() * 27);
    const dt = new Date(y, m - 1, d);
    if ((HOURS[dt.getDay()] ?? []).length === 0) continue; // closed days
    const hh = 9 + Math.floor(rnd() * 9);
    const roll = rnd();
    const status = roll < 0.62 ? "done" : roll < 0.72 ? "noshow" : roll < 0.84 ? "cancelled" : "confirmed";
    const openHours = [9, 10, 11, 12, 16, 17, 18, 19, 20];
    const closedHours = [22, 23, 1, 7, 14]; // clinic local time, outside opening hours
    const createdHour = rnd() < 0.28 ? closedHours[Math.floor(rnd() * closedHours.length)] : openHours[Math.floor(rnd() * openHours.length)];
    let created = zonedToUtc(y, m, Math.max(2, d - 1 - Math.floor(rnd() * 3)), createdHour, 10);
    if (wasClosed(created) && createdHour < 21 && closedHours.indexOf(createdHour) < 0) created -= 86400_000; // keep "open hours" samples on open days
    out.push({
      id: `s${y}${m}${i}`, ref: `PHY-S${i}`, service: pool[Math.floor(rnd() * pool.length)], day: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      time: `${String(hh).padStart(2, "0")}:00`, name: "Sample", phone: "+96890000000", createdAt: created, lang: "en",
      source: rnd() < 0.45 ? "assistant" : "website", status: status as Booking["status"],
      remindedAt: status === "cancelled" ? undefined : created, reviewAskedAt: status === "done" && rnd() < 0.8 ? created : undefined,
    });
  }
  const [py, pm] = shiftMonth(month, -1).split("-").map(Number);
  for (let i = 0; i < 31; i++) {
    const d = 1 + Math.floor(rnd() * 27);
    out.push({ id: `p${i}`, ref: `PHY-P${i}`, service: "assessment", day: `${py}-${String(pm).padStart(2, "0")}-${String(d).padStart(2, "0")}`, time: "10:00", name: "Sample", phone: "+96890000000", createdAt: 0, lang: "en", source: "website", status: "done" });
  }
  return out;
}
