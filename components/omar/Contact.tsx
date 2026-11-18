"use client";

import { useState } from "react";
import { BIZ } from "@/lib/omar/data";
import { waLink } from "@/lib/omar/util";

export default function Contact() {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const map = `https://maps.google.com/maps?q=${encodeURIComponent(BIZ.mapQuery)}&output=embed`;

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[var(--gold)]">Contact</p>
      <h1 className="omar-display mt-2 text-5xl font-bold">Come and see us</h1>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="grid h-fit gap-3">
          <div className="omar-card p-5">
            <p className="font-extrabold">Salon</p>
            <p className="mt-1 text-sm text-[var(--muted)]">{BIZ.address}</p>
            <p className="mt-3 font-extrabold">Hours</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Message us on WhatsApp to confirm today&apos;s hours.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a className="omar-btn omar-gold !py-2.5" href={`tel:${BIZ.tel}`}>
                Call {BIZ.phone}
              </a>
              <a className="omar-btn omar-ghost !py-2.5" href={waLink("Hi Hair by Omar, I have a question.")} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
              <a className="omar-btn omar-ghost !py-2.5" href={BIZ.facebook} target="_blank" rel="noreferrer">
                Facebook
              </a>
            </div>
          </div>
          <form
            className="omar-card grid gap-3 p-5"
            onSubmit={(e) => {
              e.preventDefault();
              window.open(waLink(`Hi Hair by Omar, I'm ${name || "a client"}. ${msg}`), "_blank", "noopener");
            }}
          >
            <p className="font-extrabold">Send a message</p>
            <input className="omar-input" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} aria-label="Your name" />
            <textarea className="omar-input" rows={4} placeholder="How can we help?" value={msg} onChange={(e) => setMsg(e.target.value)} aria-label="Message" />
            <button type="submit" className="omar-btn bg-[#25d366] text-[#052e12]" disabled={msg.trim().length < 3}>
              Send on WhatsApp
            </button>
          </form>
        </div>
        <div className="omar-card min-h-[22rem] overflow-hidden">
          <iframe title="Map to Hair by Omar" src={map} loading="lazy" className="h-full min-h-[22rem] w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>
      <a className="omar-btn omar-ghost mt-4" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BIZ.mapQuery)}`} target="_blank" rel="noreferrer">
        Directions
      </a>
    </section>
  );
}
