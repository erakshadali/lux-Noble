"use client";

import { SHOW_PRICES, byId } from "@/lib/omar/data";
import { type Booking, draftStore } from "@/lib/omar/store";
import { fmtDur, fmtTime, longDate, money } from "@/lib/omar/util";
import { toast } from "./Shell";

export function Photo({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={`h-full w-full object-cover ${className}`} />;
}

export function Stars({ n }: { n: number }) {
  return (
    <span aria-label={`${n} out of 5`} className="tracking-widest text-[var(--gold)]">
      {"★".repeat(n)}
      <span className="text-[var(--line)]">{"★".repeat(5 - n)}</span>
    </span>
  );
}

export function toggleService(id: string) {
  const cart = draftStore.get().cart;
  const has = cart.includes(id);
  draftStore.set({ cart: has ? cart.filter((x) => x !== id) : [...cart, id], time: -1 });
  toast(has ? `Removed ${byId(id)?.name}` : `Added ${byId(id)?.name}`);
}

export const priceLabel = (price: number, from?: boolean) => (!SHOW_PRICES ? "" : price === 0 ? "Free" : `${from ? "From " : ""}AED ${price.toLocaleString("en-US")}`);

export function bookingMessage(b: Pick<Booking, "ref" | "items" | "stylist" | "date" | "time" | "name" | "phone" | "total" | "mins">, note = "", intro = "Hi Hair by Omar, I would like to book:") {
  return [
    intro,
    ...b.items.map((i) => `• ${i.name} (${fmtDur(i.mins)}${SHOW_PRICES ? ", " + money(i.price) : ""})`),
    `${SHOW_PRICES ? `Total: ${money(b.total)} · ` : "Time needed: "}${fmtDur(b.mins)}`,
    `Preferred time: ${longDate(b.date)}, ${fmtTime(b.time)}`,
    `Stylist: ${b.stylist}`,
    `Name: ${b.name}`,
    `Phone: ${b.phone}`,
    note ? `Note: ${note}` : "",
    `Ref: ${b.ref}`,
  ]
    .filter(Boolean)
    .join("\n");
}
