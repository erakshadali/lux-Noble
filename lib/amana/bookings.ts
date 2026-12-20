"use client";

import { useSyncExternalStore } from "react";
import type { Lang } from "./content";

// Demo bookings live only in the visitor's own browser (localStorage). Nothing is sent anywhere.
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
};

const KEY = "amana-bookings";
const EMPTY: Booking[] = [];
const subs = new Set<() => void>();
let cache: Booking[] | null = null;

function load(): Booking[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Booking[]) : [];
    cache = Array.isArray(parsed) ? parsed : [];
  } catch {
    cache = [];
  }
  return cache;
}

function save(next: Booking[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  subs.forEach((f) => f());
}

export const getBookings = () => load();

export function addBooking(b: Booking) {
  save([...load(), b]);
}

export function clearBookings() {
  save([]);
}

export function makeRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `AMD-${s}`;
}

export function takenSet(list: Booking[]) {
  return new Set(list.map((b) => `${b.day}|${b.time}`));
}

export function useBookings(): Booking[] {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      const onStorage = (e: StorageEvent) => {
        if (e.key === KEY) {
          cache = null;
          cb();
        }
      };
      window.addEventListener("storage", onStorage);
      return () => {
        subs.delete(cb);
        window.removeEventListener("storage", onStorage);
      };
    },
    load,
    () => EMPTY,
  );
}
