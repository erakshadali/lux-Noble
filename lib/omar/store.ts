"use client";

import { useSyncExternalStore } from "react";

// A tiny localStorage-backed store, safe for server rendering (the server snapshot is always the default).
export type Store<T> = {
  subscribe: (cb: () => void) => () => void;
  get: () => T;
  server: () => T;
  set: (patch: Partial<T>) => void;
};

export function createStore<T extends object>(key: string, def: T): Store<T> {
  const listeners = new Set<() => void>();
  let raw: string | null | undefined;
  let cache = def;
  let broken = false;
  const read = () => {
    if (typeof window === "undefined" || broken) return cache;
    try {
      const r = window.localStorage.getItem(key);
      if (r !== raw) {
        raw = r;
        cache = r ? { ...def, ...JSON.parse(r) } : def;
      }
    } catch {
      broken = true;
    }
    return cache;
  };
  const emit = () => listeners.forEach((l) => l());
  return {
    subscribe(cb) {
      listeners.add(cb);
      const on = (e: StorageEvent) => {
        if (e.key === key) emit();
      };
      window.addEventListener("storage", on);
      return () => {
        listeners.delete(cb);
        window.removeEventListener("storage", on);
      };
    },
    get: read,
    server: () => def,
    set(patch) {
      cache = { ...read(), ...patch };
      raw = JSON.stringify(cache);
      try {
        window.localStorage.setItem(key, raw);
      } catch {
        broken = true;
      }
      emit();
    },
  };
}

export function useStore<T extends object>(s: Store<T>): T {
  return useSyncExternalStore(s.subscribe, s.get, s.server);
}

export type Draft = {
  cart: string[];
  stylist: string;
  date: string;
  time: number;
  name: string;
  phone: string;
  email: string;
  note: string;
  firstVisit: boolean;
  step: number;
  replace: string; // booking ref being rescheduled
};
export const DRAFT_DEFAULT: Draft = { cart: [], stylist: "any", date: "", time: -1, name: "", phone: "", email: "", note: "", firstVisit: false, step: 0, replace: "" };
export const draftStore = createStore<Draft>("omar-draft-v1", DRAFT_DEFAULT);

export type Booking = {
  ref: string;
  items: { id: string; name: string; mins: number; price: number }[];
  stylist: string;
  date: string;
  time: number;
  name: string;
  phone: string;
  total: number;
  mins: number;
  created: string;
  status: "confirmed" | "cancelled" | "rescheduled";
};
export const bookingStore = createStore<{ list: Booking[] }>("omar-bookings-v1", { list: [] });

export type Feedback = { id: string; name: string; rating: number; service: string; text: string; when: string; sub: [number, number, number]; recommend: boolean };
export const feedbackStore = createStore<{ list: Feedback[] }>("omar-feedback-v1", { list: [] });

export const toastStore = createStore<{ msg: string; id: number }>("omar-toast-v1-mem", { msg: "", id: 0 });
