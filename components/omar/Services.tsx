"use client";

import Link from "next/link";
import { useState } from "react";
import { BIZ, CATEGORIES, SERVICES, SHOW_PRICES, byId } from "@/lib/omar/data";
import { draftStore, useStore } from "@/lib/omar/store";
import { fmtDur, money } from "@/lib/omar/util";
import { priceLabel, toggleService } from "./ui";

export default function Services() {
  const [cat, setCat] = useState("all");
  const draft = useStore(draftStore);
  const list = cat === "all" ? SERVICES : SERVICES.filter((s) => s.cat === cat);
  const total = draft.cart.reduce((n, id) => n + (byId(id)?.price ?? 0), 0);
  const mins = draft.cart.reduce((n, id) => n + (byId(id)?.mins ?? 0), 0);

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[var(--gold)]">Services &amp; prices</p>
      <h1 className="omar-display mt-2 text-5xl font-bold md:text-6xl">Choose what you need</h1>
      <p className="mt-3 max-w-xl text-[var(--muted)]">Tap Add on anything you like, then book. Ask us for prices when you book.</p>

      <div className="omar-strip mt-6" role="group" aria-label="Category">
        {[{ key: "all", label: "All" }, ...CATEGORIES].map((c) => (
          <button key={c.key} type="button" className="omar-chip" aria-pressed={cat === c.key} onClick={() => setCat(c.key)}>
            {c.label}
          </button>
        ))}
      </div>

      <ul className="mt-4 grid gap-3">
        {list.map((s) => {
          const on = draft.cart.includes(s.id);
          return (
            <li key={s.id} className={`omar-card flex items-center gap-4 p-4 transition ${on ? "!border-[var(--gold)] shadow-lg" : ""}`}>
              <div className="min-w-0 flex-1">
                <p className="font-extrabold">
                  {s.name}
                  {s.popular && <span className="ml-2 rounded-full bg-[var(--gold2)] px-2 py-0.5 align-middle text-[10px] font-extrabold uppercase text-[#5b4416]">Popular</span>}
                </p>
                <p className="mt-0.5 text-sm text-[var(--muted)]">{s.desc}</p>
                <p className="mt-1.5 text-sm font-bold">
                  {SHOW_PRICES ? priceLabel(s.price, s.from) + " · " : ""}<span className="font-medium text-[var(--muted)]">About {fmtDur(s.mins)}</span>
                </p>
              </div>
              <button type="button" onClick={() => toggleService(s.id)} aria-pressed={on} className={`omar-btn shrink-0 !px-5 !py-2.5 ${on ? "omar-ghost !border-[var(--gold)]" : "omar-gold"}`}>
                {on ? "Added ✓" : "Add"}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="sticky bottom-20 mt-6 md:bottom-4">
        <div className="omar-card flex flex-wrap items-center justify-between gap-3 p-4 shadow-xl">
          <p className="text-sm font-bold">
            {draft.cart.length ? `${draft.cart.length} selected · ${SHOW_PRICES ? money(total) + " · " : ""}${fmtDur(mins)}` : "Nothing selected yet"}
          </p>
          <Link href={`${BIZ.base}/book`} className="omar-btn omar-gold !py-2.5">
            {draft.cart.length ? "Continue to booking" : "Book without choosing"}
          </Link>
        </div>
      </div>
    </section>
  );
}
