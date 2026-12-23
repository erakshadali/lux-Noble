"use client";

import { useSyncExternalStore } from "react";
import type { Lang } from "@/lib/physio/content";

const KEY = "physio-lang";
const subs = new Set<() => void>();

function read(): Lang {
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (q === "ar" || q === "en") localStorage.setItem(KEY, q);
    return localStorage.getItem(KEY) === "ar" ? "ar" : "en";
  } catch {
    return "en";
  }
}

export function setLang(l: Lang) {
  try {
    localStorage.setItem(KEY, l);
  } catch {}
  subs.forEach((f) => f());
}

export function useLang(): Lang {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      window.addEventListener("storage", cb);
      return () => {
        subs.delete(cb);
        window.removeEventListener("storage", cb);
      };
    },
    read,
    () => "en" as Lang,
  );
}

// Inline translation: <T en="Book now" ar="احجز الآن" />
export function T({ en, ar }: { en: string; ar: string }) {
  return <>{useLang() === "ar" ? ar : en}</>;
}

// For attributes such as placeholders: const t = useT(); t("Name", "الاسم")
export function useT() {
  const l = useLang();
  return (en: string, ar: string) => (l === "ar" ? ar : en);
}

export function LangShell({ className, children }: { className: string; children: React.ReactNode }) {
  const l = useLang();
  return (
    <div dir={l === "ar" ? "rtl" : "ltr"} lang={l} className={`${className} ${l === "ar" ? "ph-ar" : ""}`}>
      {children}
    </div>
  );
}

export function LangToggle({ className = "" }: { className?: string }) {
  const l = useLang();
  return (
    <button
      type="button"
      onClick={() => setLang(l === "ar" ? "en" : "ar")}
      aria-label={l === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line)] bg-white px-3.5 text-sm font-semibold text-[var(--brand-d)] shadow-sm transition hover:border-[var(--brand)] hover:bg-[var(--tint)] ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
      </svg>
      {l === "ar" ? "EN" : "عربي"}
    </button>
  );
}
