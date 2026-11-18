"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BIZ, CATEGORIES, SERVICES, SHOW_PRICES, STYLISTS, byId } from "@/lib/omar/data";
import { type Booking as BookingT, bookingStore, draftStore, DRAFT_DEFAULT, useStore } from "@/lib/omar/store";
import { downloadIcs, fmtDur, fmtTime, iso, longDate, money, newRef, nowMinutes, parseDay, shortDate, slotsFor, useMinute, useToday, waLink } from "@/lib/omar/util";
import { toast } from "./Shell";
import { bookingMessage, priceLabel, toggleService } from "./ui";


function Num({ n, ok }: { n: number; ok: boolean }) {
  return (
  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-extrabold ${ok ? "bg-[var(--gold)] text-white" : "bg-[var(--ink)] text-white"}`}>{ok ? "✓" : n}</span>
  );
}

export default function Booking() {
  const draft = useStore(draftStore);
  const store = useStore(bookingStore);
  const today = useToday();
  const minute = useMinute();
  const [done, setDone] = useState<BookingT | null>(null);
  const [noteSent, setNoteSent] = useState("");

  const items = draft.cart.map(byId).filter((x): x is NonNullable<ReturnType<typeof byId>> => !!x);
  const total = items.reduce((n, s) => n + s.price, 0);
  const mins = items.reduce((n, s) => n + s.mins, 0);
  const days = useMemo(() => {
    if (!today) return [];
    const base = parseDay(today);
    return Array.from({ length: 14 }, (_, i) => iso(new Date(base.getFullYear(), base.getMonth(), base.getDate() + i)));
  }, [today]);
  const date = draft.date && days.includes(draft.date) ? draft.date : (days[0] ?? "");
  const slots = date ? slotsFor(date, mins, draft.stylist, today, nowMinutes(minute)) : [];
  const stylist = STYLISTS.find((s) => s.id === draft.stylist)?.name ?? "Any stylist";
  const phoneOk = draft.phone.replace(/\D/g, "").length >= 7;
  const nameOk = draft.name.trim().length >= 2;


  function confirm() {
    const b: BookingT = {
      ref: newRef(),
      items: items.map(({ id, name, mins: m, price }) => ({ id, name, mins: m, price })),
      stylist,
      date,
      time: draft.time,
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      total,
      mins,
      created: new Date().toISOString(),
      status: "confirmed",
    };
    const list = store.list.map((x) => (x.ref === draft.replace ? { ...x, status: "rescheduled" as const } : x));
    bookingStore.set({ list: [b, ...list] });
    setNoteSent(draft.note);
    setDone(b);
    draftStore.set({ ...DRAFT_DEFAULT, name: draft.name, phone: draft.phone, email: draft.email });
    toast(draft.replace ? "Booking moved" : "Request saved");
  }

  if (done) {
    const msg = bookingMessage(done, noteSent);
    return (
      <section className="mx-auto max-w-xl px-4 py-12">
        <div className="omar-card omar-rise p-7 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[var(--gold)] text-3xl text-white">✓</div>
          <h1 className="omar-display mt-4 text-4xl font-bold">You&apos;re nearly done</h1>
          <p className="mt-2 text-[var(--muted)]">Tap the green button to send your request to the salon on WhatsApp. Your time is confirmed when they reply.</p>
          <p className="mt-4 text-sm font-bold">
            {longDate(done.date)} · {fmtTime(done.time)} · Ref {done.ref}
          </p>
          <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-[#e7f7d9] p-4 text-left font-sans text-sm leading-relaxed text-[#14301a]">{msg}</pre>
          <div className="mt-5 grid gap-3">
            <a href={waLink(msg)} target="_blank" rel="noreferrer" className="omar-btn bg-[#25d366] text-[#052e12]">
              Send on WhatsApp
            </a>
            <button type="button" className="omar-btn omar-ghost" onClick={() => downloadIcs({ ref: done.ref, date: done.date, time: done.time, mins: done.mins, summary: `Hair by Omar: ${done.items.map((i) => i.name).join(", ")}` })}>
              Add to calendar
            </button>
            <Link href={`${BIZ.base}/bookings`} className="omar-btn omar-ghost">
              My bookings
            </Link>
          </div>
          <p className="mt-4 text-xs text-[var(--muted)]">Your request is only sent when you tap the WhatsApp button.</p>
        </div>
      </section>
    );
  }

  const ready = items.length > 0 && draft.time >= 0 && !!date && nameOk && phoneOk;
  const missing = items.length === 0 ? "Choose a service" : draft.time < 0 ? "Pick a time" : !nameOk ? "Add your name" : !phoneOk ? "Add your phone" : "";
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const next: { label: string; go: (() => void) | null } =
    items.length === 0
      ? { label: "Choose a service", go: null }
      : draft.time < 0 || !date
        ? { label: "Continue: pick day & time", go: () => jump("when") }
        : !(nameOk && phoneOk)
          ? { label: "Continue: your details", go: () => jump("details") }
          : { label: draft.replace ? "Confirm new time" : "Confirm booking", go: confirm };

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 pb-36 md:pb-8">
      <h1 className="omar-display text-4xl font-bold md:text-5xl">{draft.replace ? "Move your booking" : "Book your chair"}</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Fill the 4 parts below, tap Confirm, then send everything on WhatsApp.</p>

      <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 pb-40 md:pb-0">
          <div className="omar-card p-5">
            <h2 className="flex items-center gap-3 text-lg font-extrabold">
              <Num n={1} ok={items.length > 0} /> Choose services
            </h2>
            <div className="mt-4 grid gap-4">
              {CATEGORIES.map((c) => (
                <div key={c.key}>
                  <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--muted)]">{c.label}</p>
                  <ul className="mt-2 grid gap-2">
                    {SERVICES.filter((s) => s.cat === c.key).map((s) => {
                      const on = draft.cart.includes(s.id);
                      return (
                        <li key={s.id}>
                          <button type="button" aria-pressed={on} onClick={() => toggleService(s.id)} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${on ? "border-[var(--gold)] bg-[#fbf6ea]" : "border-[var(--line)] bg-white"}`}>
                            <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border text-xs ${on ? "border-[var(--gold)] bg-[var(--gold)] text-white" : "border-[var(--line)]"}`}>{on ? "✓" : ""}</span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-bold">{s.name}</span>
                              <span className="block text-xs text-[var(--muted)]">{fmtDur(s.mins)}</span>
                            </span>
                            {SHOW_PRICES && <span className="text-sm font-extrabold">{priceLabel(s.price, s.from)}</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="omar-card p-5">
            <h2 id="when" className="flex scroll-mt-24 items-center gap-3 text-lg font-extrabold">
              <Num n={2} ok={draft.time >= 0 && !!date} /> Preferred day &amp; time
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {STYLISTS.map((s) => (
                <button key={s.id} type="button" aria-pressed={draft.stylist === s.id} onClick={() => draftStore.set({ stylist: s.id, time: -1 })} className={`rounded-xl border p-3 text-left ${draft.stylist === s.id ? "border-[var(--gold)] bg-[#fbf6ea]" : "border-[var(--line)] bg-white"}`}>
                  <span className="block font-extrabold">{s.name}</span>
                  <span className="block text-xs text-[var(--muted)]">{s.role}</span>
                </button>
              ))}
            </div>
            <div className="omar-strip mt-4">
              {days.map((d) => {
                const dt = parseDay(d);
                return (
                  <button key={d} type="button" aria-pressed={d === date} onClick={() => draftStore.set({ date: d, time: -1 })} className={`omar-chip !rounded-2xl !px-4 !py-2.5 text-center ${d === date ? "on" : ""}`}>
                    <span className="block text-[11px] uppercase opacity-70">{dt.toLocaleDateString("en-GB", { weekday: "short" })}</span>
                    <span className="block text-lg">{dt.getDate()}</span>
                    <span className="block text-[11px] opacity-70">{dt.toLocaleDateString("en-GB", { month: "short" })}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.map((s) => (
                <button key={s.t} type="button" disabled={s.off} aria-pressed={draft.time === s.t} onClick={() => draftStore.set({ time: s.t, date })} className={`omar-chip !rounded-xl ${draft.time === s.t ? "on" : ""}`}>
                  {fmtTime(s.t)}
                </button>
              ))}
              {date && slots.every((s) => s.off) && <p className="col-span-full text-sm text-[var(--muted)]">No times left this day. Try another day.</p>}
            </div>
            <p className="mt-2 text-xs text-[var(--muted)]">Needs {fmtDur(Math.max(mins, 30))}. The salon will confirm your time or suggest another on WhatsApp.</p>
          </div>

          <div className="omar-card grid gap-4 p-5">
            <h2 id="details" className="flex scroll-mt-24 items-center gap-3 text-lg font-extrabold">
              <Num n={3} ok={nameOk && phoneOk} /> Your details
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-bold">
                Your name
                <input className="omar-input" autoComplete="name" value={draft.name} onChange={(e) => draftStore.set({ name: e.target.value })} />
              </label>
              <label className="grid gap-1.5 text-sm font-bold">
                Phone / WhatsApp
                <input className="omar-input" inputMode="tel" autoComplete="tel" placeholder="+971 5x xxx xxxx" value={draft.phone} onChange={(e) => draftStore.set({ phone: e.target.value })} />
              </label>
            </div>
            <label className="grid gap-1.5 text-sm font-bold">
              Note <span className="font-medium text-[var(--muted)]">(optional)</span>
              <textarea className="omar-input" rows={2} placeholder="Hair length, inspiration, group size…" value={draft.note} onChange={(e) => draftStore.set({ note: e.target.value })} />
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" className="h-5 w-5 accent-[#b08a4a]" checked={draft.firstVisit} onChange={(e) => draftStore.set({ firstVisit: e.target.checked })} />
              This is my first visit
            </label>
          </div>

          <div className="omar-card p-5 md:hidden">
            <h2 className="flex items-center gap-3 text-lg font-extrabold">
              <Num n={4} ok={false} /> Confirm
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">Tap the button below. Then send the details on WhatsApp.</p>
          </div>
        </div>

        <aside className="omar-card h-fit p-5 md:sticky md:top-24" aria-label="Summary">
          <p className="flex items-center gap-3 text-lg font-extrabold">
            <span className="hidden md:grid"><Num n={4} ok={ready} /></span> Your booking
          </p>
          {items.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--muted)]">Pick at least one service.</p>
          ) : (
            <ul className="mt-3 grid gap-2 text-sm">
              {items.map((s) => (
                <li key={s.id} className="flex justify-between gap-3">
                  <span>{s.name}</span>
                  {SHOW_PRICES && <span className="font-bold">{s.price ? money(s.price) : "Free"}</span>}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex justify-between border-t border-[var(--line)] pt-3 font-extrabold">
            <span>{fmtDur(mins)}</span>
            <span>{SHOW_PRICES ? money(total) : ""}</span>
          </div>
          {date && draft.time >= 0 && (
            <p className="mt-2 text-sm text-[var(--muted)]">
              {shortDate(date)} · {fmtTime(draft.time)} · {stylist}
            </p>
          )}
          <button type="button" className="omar-btn omar-gold mt-4 hidden w-full md:inline-flex" disabled={!ready} onClick={confirm}>
            {draft.replace ? "Confirm new time" : "Confirm booking"}
          </button>
          {!ready && <p className="mt-2 hidden text-center text-xs text-[var(--muted)] md:block">{missing}</p>}
        </aside>
      </div>

      {/* Pop-up that tells the visitor the next step (phones) */}
      <div className="fixed inset-x-0 bottom-0 z-40 md:hidden" role="region" aria-label="Next step">
        <div className="omar-rise mx-auto max-w-md rounded-t-3xl border border-b-0 border-[var(--line)] bg-white p-4 shadow-[0_-18px_50px_-12px_rgba(0,0,0,0.35)]">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-extrabold">
                {items.length === 0 ? "No service selected" : `${items.length} service${items.length > 1 ? "s" : ""} selected`}
              </p>
              <p className="truncate text-xs text-[var(--muted)]">
                {SHOW_PRICES && items.length ? `${money(total)} · ` : ""}
                {items.length ? fmtDur(mins) : "Tap a service to add it"}
                {draft.time >= 0 && date ? ` · ${shortDate(date)} ${fmtTime(draft.time)}` : ""}
              </p>
            </div>
            <div className="flex shrink-0 gap-1" aria-hidden>
              {[items.length > 0, draft.time >= 0 && !!date, nameOk && phoneOk].map((ok, i) => (
                <span key={i} className={`h-2 w-6 rounded-full ${ok ? "bg-[var(--gold)]" : "bg-[var(--line)]"}`} />
              ))}
            </div>
          </div>
          <button type="button" className="omar-btn omar-gold mt-3 w-full !py-3.5 !text-base" disabled={!next.go} onClick={next.go ?? undefined}>
            {next.label} {next.go && <span className="omar-arrow">→</span>}
          </button>
        </div>
      </div>
    </section>
  );
}
