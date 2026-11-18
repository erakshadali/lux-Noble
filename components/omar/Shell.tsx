"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BIZ, SHOW_PRICES, byId } from "@/lib/omar/data";
import { draftStore, toastStore, useStore } from "@/lib/omar/store";
import { fmtDur, money } from "@/lib/omar/util";

const NAV: [string, string][] = [
  ["", "Home"],
  ["/services", "Services"],
  ["/book", "Book"],
  ["/bookings", "My bookings"],
  ["/contact", "Contact"],
];

export function toast(msg: string) {
  toastStore.set({ msg, id: Date.now() });
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const draft = useStore(draftStore);
  const t = useStore(toastStore);
  const [shown, setShown] = useState(0);
  const first = useRef<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [path]);
  useEffect(() => {
    if (first.current === null) first.current = t.id;
    if (!t.id || t.id === first.current) return;
    const a = setTimeout(() => setShown(t.id), 0);
    const b = setTimeout(() => setShown(0), 2600);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [t.id]);

  const here = path.replace(BIZ.base, "") || "";
  const items = draft.cart.map(byId).filter((x) => !!x);
  const cartTotal = items.reduce((n, s) => n + (s?.price ?? 0), 0);
  const cartMins = items.reduce((n, s) => n + (s?.mins ?? 0), 0);
  const onBook = here === "/book";

  return (
    <>
      <header className="sticky top-0 z-40 bg-[var(--bronze)] text-white shadow-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href={BIZ.base} className="omar-bold text-2xl tracking-wide">
            Hair <span className="omar-script text-[var(--gold2)] normal-case tracking-normal">by</span> Omar
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {NAV.map(([h, label]) => (
              <Link
                key={label}
                href={BIZ.base + h}
                aria-current={here === h ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-widest transition ${here === h ? "bg-white text-[var(--bronze)]" : "hover:bg-white/10"}`}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href={`${BIZ.base}/book`} className="omar-btn hidden whitespace-nowrap bg-white !py-2.5 !text-[var(--bronze)] lg:inline-flex">
              Book now{draft.cart.length ? ` (${draft.cart.length})` : ""} <span className="omar-arrow !bg-[var(--bronze)] !text-white">→</span>
            </Link>
            <button type="button" className="grid h-11 w-11 place-items-center rounded-full border border-white/30 md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
              <span className="block h-0.5 w-5 bg-white shadow-[0_6px_0_#fff,0_-6px_0_#fff]" />
            </button>
          </div>
        </div>
        {open && (
          <nav className="border-t border-white/15 px-4 pb-4 md:hidden" aria-label="Mobile">
            {NAV.map(([h, label]) => (
              <Link key={label} href={BIZ.base + h} onClick={() => setOpen(false)} className={`omar-bold block border-b border-white/10 py-3.5 text-2xl ${here === h ? "text-[var(--gold2)]" : ""}`}>
                {label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main className="pb-24 md:pb-0">{children}</main>

      <footer className="omar-dark bg-[var(--dark)] px-4 py-14 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">
          <div>
            <p className="omar-bold text-4xl">
              Hair <span className="omar-script text-[var(--gold2)] normal-case">by</span> Omar
            </p>
            <p className="mt-3 max-w-xs text-sm text-white/65">Hair studio in {BIZ.area}, {BIZ.city}. Book your chair in under a minute.</p>
          </div>
          <div className="text-sm text-white/75">
            <p className="font-bold text-white">Visit &amp; contact</p>
            <p className="mt-2">{BIZ.address}</p>
            <a className="mt-2 inline-block underline" href={`tel:${BIZ.tel}`}>
              {BIZ.phone}
            </a>
            <p className="mt-1 text-white/55">Message us on WhatsApp to confirm opening hours.</p>
          </div>
          <div className="text-sm text-white/75">
            <p className="font-bold text-white">Quick links</p>
            <ul className="mt-2 space-y-1.5">
              {NAV.slice(1).map(([h, l]) => (
                <li key={l}>
                  <Link className="hover:text-white" href={BIZ.base + h}>
                    {l}
                  </Link>
                </li>
              ))}
              <li>
                <a className="hover:text-white" href={BIZ.facebook} target="_blank" rel="noreferrer">
                  Facebook
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-6xl border-t border-white/10 pt-5 text-xs text-white/40">© Hair by Omar, {BIZ.area}. Website by Onwebsite.</p>
      </footer>

      {!onBook && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-3 py-2.5 md:hidden">
          <Link href={`${BIZ.base}/book`} className="omar-btn omar-bold w-full !rounded-xl bg-[var(--bronze)] !py-4 !text-lg text-white shadow-2xl">
            {draft.cart.length ? `Book ${draft.cart.length} service${draft.cart.length > 1 ? "s" : ""} · ${SHOW_PRICES ? money(cartTotal) : fmtDur(cartMins)}` : "Book an appointment"}
          </Link>
        </div>
      )}

      <div role="status" aria-live="polite" className={`pointer-events-none fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full bg-[var(--ink)] px-5 py-3 text-sm font-bold text-white shadow-2xl transition ${shown ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"}`}>
        {t.msg}
      </div>
    </>
  );
}
