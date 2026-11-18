"use client";

import { useSyncExternalStore } from "react";
import { BIZ } from "./data";

export const pad = (n: number) => String(n).padStart(2, "0");
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const fmtTime = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
};
export const fmtDur = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}m` : ""}`);
export const longDate = (s: string) => parseDay(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
export const shortDate = (s: string) => parseDay(s).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
export const money = (n: number) => `AED ${n.toLocaleString("en-US")}`;
export const hash = (s: string) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};

// "Today" and "now" come from the visitor's own clock so the static pages always show the right days.
const noopSub = () => () => {};
function minuteSub(cb: () => void) {
  const t = setInterval(cb, 30000);
  return () => clearInterval(t);
}
export const useToday = () => useSyncExternalStore(noopSub, () => iso(new Date()), () => "");
export const useMinute = () => useSyncExternalStore(minuteSub, () => Math.floor(Date.now() / 60000), () => 0);

export function nowMinutes(minute: number) {
  if (!minute) return 0;
  const d = new Date(minute * 60000);
  return d.getHours() * 60 + d.getMinutes();
}

export type Slot = { t: number; off: boolean };
// Preferred-time slots. The salon confirms or suggests another time on WhatsApp.
export function slotsFor(day: string, need: number, stylist: string, today: string, nowMin: number): Slot[] {
  const out: Slot[] = [];
  const len = Math.max(need, 30);
  for (let t = BIZ.open; t + len <= BIZ.close; t += 30) {
    const passed = day === today && t <= nowMin + 60;
    out.push({ t, off: passed });
  }
  return out;
}

export function statusLine(nowMin: number) {
  if (!nowMin) return "";
  if (nowMin >= BIZ.open && nowMin < BIZ.close) return `Open now · until ${fmtTime(BIZ.close)}`;
  if (nowMin < BIZ.open) return `Opens today at ${fmtTime(BIZ.open)}`;
  return `Closed · opens tomorrow at ${fmtTime(BIZ.open)}`;
}

export const waLink = (text: string) => `https://wa.me/${BIZ.waDigits}?text=${encodeURIComponent(text)}`;

export function newRef() {
  return `HBO-${1000 + (hash(String(Date.now()) + Math.random()) % 9000)}`;
}

export function downloadIcs(b: { ref: string; date: string; time: number; mins: number; summary: string }) {
  const start = new Date(parseDay(b.date).getTime() + b.time * 60000);
  const end = new Date(start.getTime() + b.mins * 60000);
  const f = (x: Date) => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Onwebsite//HairByOmar//EN",
    "BEGIN:VEVENT",
    `UID:${b.ref}@onwebsite`,
    `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(start)}`,
    `DTEND:${f(end)}`,
    `SUMMARY:${b.summary.replace(/[,;\n]/g, " ")}`,
    `LOCATION:${BIZ.address.replace(/[,;\n]/g, " ")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${b.ref}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
