"use client";

import { useSyncExternalStore } from "react";
import { CLINIC, setRealCalendar, type Lang } from "./content";

// Bookings store.
//  - Server mode (a database is configured): bookings are saved on the server and polled, so the clinic dashboard updates by itself.
//  - Off mode (no database): bookings live only in this browser (localStorage), as in the original demo.
export type Status = "new" | "confirmed" | "done" | "noshow" | "cancelled";
export type Booking = {
  id: string;
  ref: string;
  service: string; // treatment id
  day: string; // YYYY-MM-DD
  time: string; // HH:MM
  name: string;
  phone: string;
  note?: string;
  createdAt: number;
  lang: Lang;
  source: "website" | "assistant";
  email?: string;
  status?: Status;
  seen?: boolean;
  remindedAt?: number;
  reviewAskedAt?: number;
};
export type Mode = "unknown" | "off" | "demo" | "clinic";

const KEY = "physio-bookings";
const EMPTY: Booking[] = [];
const subs = new Set<() => void>();
let cache: Booking[] | null = null;
let serverTaken = new Set<string>();
let mode: Mode = "unknown";
let authed = false;
let started = false;
const startedAt = Date.now();
const knownIds = new Set<string>();
const newListeners = new Set<(b: Booking) => void>();

const emit = () => subs.forEach((f) => f());

function loadLocal(): Booking[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Booking[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function load(): Booking[] {
  if (cache) return cache;
  cache = loadLocal();
  cache.forEach((b) => knownIds.add(b.id));
  if (!started && typeof window !== "undefined") {
    started = true;
    queueMicrotask(init);
  }
  return cache;
}

function save(next: Booking[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  emit();
}

async function init() {
  try {
    const r = await fetch("/api/physio/status", { cache: "no-store" });
    const j = (await r.json()) as { mode: Mode; authed: boolean };
    mode = j.mode;
    authed = j.authed;
  } catch {
    mode = "off";
  }
  setRealCalendar(mode === "clinic");
  emit();
  if (mode === "off") return;
  await sync();
  window.setInterval(() => { if (document.visibilityState === "visible") void sync(); }, 15_000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") void sync(); });
}

export async function sync() {
  if (mode === "off" || mode === "unknown") return;
  try {
    const [s, b] = await Promise.all([fetch("/api/physio/slots", { cache: "no-store" }), fetch("/api/physio/bookings", { cache: "no-store" })]);
    if (s.ok) serverTaken = new Set(((await s.json()) as { taken: string[] }).taken);
    if (b.status === 401) authed = false;
    if (b.ok) {
      authed = true;
      const list = ((await b.json()) as { bookings: Booking[] }).bookings;
      const fresh = list.filter((x) => !knownIds.has(x.id) && x.createdAt > startedAt - 1000);
      list.forEach((x) => knownIds.add(x.id));
      cache = list;
      fresh.forEach((x) => newListeners.forEach((f) => f(x)));
    }
  } catch {}
  cache = [...(cache ?? [])]; // new snapshot so slot lists recompute when taken times change
  emit();
}

export const getBookings = () => load();
export const getMode = () => mode;
export const isAuthed = () => authed;
export const onNewBooking = (f: (b: Booking) => void) => {
  newListeners.add(f);
  return () => newListeners.delete(f);
};

export function addBooking(b: Booking) {
  save([...load().filter((x) => x.id !== b.id), { ...b, status: "new" }]);
  if (mode === "off" || mode === "unknown") return;
  knownIds.add(b.id);
  void fetch("/api/physio/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) })
    .then(async (r) => {
      if (r.status === 409) save(load().filter((x) => x.id !== b.id)); // someone else took that time first
      void sync();
    })
    .catch(() => {});
}

export async function setStatus(id: string, status: Status) {
  save(load().map((x) => (x.id === id ? { ...x, status, seen: true } : x)));
  if (mode === "off" || mode === "unknown") return;
  await fetch(`/api/physio/bookings/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }).catch(() => {});
  void sync();
}

export async function markSent(id: string, kind: "reminded" | "review") {
  const now = Date.now();
  save(load().map((x) => (x.id === id ? { ...x, ...(kind === "reminded" ? { remindedAt: now } : { reviewAskedAt: now }) } : x)));
  if (mode === "off" || mode === "unknown") return;
  await fetch(`/api/physio/bookings/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mark: kind }) }).catch(() => {});
  void sync();
}

export async function login(password: string): Promise<boolean> {
  const r = await fetch("/api/physio/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }).catch(() => null);
  if (r?.ok) {
    authed = true;
    await sync();
    return true;
  }
  return false;
}

export async function logout() {
  await fetch("/api/physio/logout", { method: "POST" }).catch(() => {});
  authed = false;
  cache = loadLocal();
  emit();
}

export function clearBookings() {
  save([]);
}

export function makeRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `${CLINIC.refPrefix}-${s}`;
}

export function takenSet(list: Booking[]) {
  const s = new Set(list.filter((b) => b.status !== "cancelled").map((b) => `${b.day}|${b.time}`));
  serverTaken.forEach((k) => s.add(k));
  return s;
}

function subscribe(cb: () => void) {
  subs.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY && mode === "off") {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    subs.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useBookings(): Booking[] {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}

// Snapshot of the data mode; changes after the first status check.
const snap = () => `${mode}|${authed ? 1 : 0}`;
export function useMode(): { mode: Mode; authed: boolean } {
  const s = useSyncExternalStore(subscribe, snap, () => "unknown|0");
  load();
  const [m, a] = s.split("|");
  return { mode: m as Mode, authed: a === "1" };
}
