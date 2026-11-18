"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BIZ, SHOW_PRICES } from "@/lib/omar/data";
import { bookingStore, draftStore, useStore } from "@/lib/omar/store";
import { downloadIcs, fmtDur, fmtTime, longDate, money, waLink } from "@/lib/omar/util";
import { toast } from "./Shell";
import { bookingMessage } from "./ui";

const BADGE = { confirmed: "bg-[#e7f7d9] text-[#1f5a2a]", cancelled: "bg-[#fde4e1] text-[#8a2a1f]", rescheduled: "bg-[#eee] text-[#555]" } as const;
const LABEL = { confirmed: "Requested", cancelled: "Cancelled", rescheduled: "Moved" } as const;

export default function Bookings() {
  const { list } = useStore(bookingStore);
  const router = useRouter();

  function cancel(ref: string) {
    bookingStore.set({ list: list.map((b) => (b.ref === ref ? { ...b, status: "cancelled" as const } : b)) });
    toast("Booking cancelled");
  }
  function move(ref: string) {
    const b = list.find((x) => x.ref === ref);
    if (!b) return;
    draftStore.set({ cart: b.items.map((i) => i.id), stylist: b.stylist === "Omar" ? "omar" : "any", date: "", time: -1, name: b.name, phone: b.phone, replace: ref, step: 1 });
    router.push(`${BIZ.base}/book`);
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[var(--gold)]">My bookings</p>
      <h1 className="omar-display mt-2 text-5xl font-bold">Your visits</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Saved on this device only.</p>

      {list.length === 0 ? (
        <div className="omar-card mt-6 p-8 text-center">
          <p className="font-bold">No bookings yet.</p>
          <Link href={`${BIZ.base}/book`} className="omar-btn omar-gold mt-4">
            Book your chair
          </Link>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4">
          {list.map((b) => {
            const active = b.status === "confirmed";
            return (
              <li key={b.ref} className={`omar-card p-5 ${active ? "" : "opacity-70"}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-extrabold">
                      {longDate(b.date)} · {fmtTime(b.time)}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      {b.ref} · {b.stylist}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${BADGE[b.status]}`}>{LABEL[b.status]}</span>
                </div>
                <ul className="mt-3 text-sm">
                  {b.items.map((i) => (
                    <li key={i.id} className="flex justify-between py-0.5">
                      <span>{i.name}</span>
                      {SHOW_PRICES && <span className="font-bold">{i.price ? money(i.price) : "Free"}</span>}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 border-t border-[var(--line)] pt-2 text-sm font-extrabold">
                  {fmtDur(b.mins)}{SHOW_PRICES ? ` · ${money(b.total)}` : ""}
                </p>
                {active && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a href={waLink(bookingMessage(b))} target="_blank" rel="noreferrer" className="omar-btn bg-[#25d366] !py-2.5 text-[#052e12]">
                      Send on WhatsApp
                    </a>
                    <button type="button" className="omar-btn omar-ghost !py-2.5" onClick={() => downloadIcs({ ref: b.ref, date: b.date, time: b.time, mins: b.mins, summary: `Hair by Omar: ${b.items.map((i) => i.name).join(", ")}` })}>
                      Calendar
                    </button>
                    <button type="button" className="omar-btn omar-ghost !py-2.5" onClick={() => move(b.ref)}>
                      Move
                    </button>
                    <button type="button" className="omar-btn omar-ghost !py-2.5" onClick={() => cancel(b.ref)}>
                      Cancel
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
