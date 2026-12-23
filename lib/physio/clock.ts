"use client";

import { useMemo, useSyncExternalStore } from "react";

// Current time as a stable snapshot that refreshes once a minute.
// On the server (and the first client render) it is null, so dates never cause a hydration mismatch.
export function useNow(): Date | null {
  const ts = useSyncExternalStore(
    (cb) => {
      const id = window.setInterval(cb, 30_000);
      return () => window.clearInterval(id);
    },
    () => Math.floor(Date.now() / 60_000) * 60_000,
    () => 0,
  );
  return useMemo(() => (ts ? new Date(ts) : null), [ts]);
}

// Opens the floating assistant, optionally sending a first command (for example "cmd:book").
export function openChat(cmd?: string) {
  window.dispatchEvent(new CustomEvent("physio:open-chat", { detail: { cmd } }));
}

export function pickService(id: string) {
  window.dispatchEvent(new CustomEvent("physio:select-service", { detail: { id } }));
}
