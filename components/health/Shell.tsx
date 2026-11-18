"use client";

import Link from "next/link";
import { useState } from "react";
import Icon, { WhatsAppIcon } from "./Icon";

export type ShellBiz = {
  slug: string;
  name: string;
  hi?: string;
  type: "hospital" | "clinic";
  phone: string;
  tel: string;
  wa: string;
  address: string;
  open24: boolean;
  opens?: string;
  depts: { slug: string; name: string }[];
  mapUrl: string;
  rating: number;
  reviews: number;
  hasRating: boolean;
  city: string;
  place: string;
  oman: boolean;
  c1: string;
  c2: string;
  soft: string;
  dark: string;
  demoWa: string;
};

function initials(name: string) {
  const w = name.replace(/[^A-Za-z ]/g, " ").split(/\s+/).filter((x) => x.length > 1 && !/^(Dr|The|And|Of|Hospital|Clinic|Centre|Center|Medical|Multispeciality)$/i.test(x));
  return (w[0]?.[0] ?? "H") + (w[1]?.[0] ?? "");
}

export default function Shell({ b, children }: { b: ShellBiz; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const base = `/health/${b.slug}`;
  const nav = b.type === "hospital"
    ? [["Home", ""], ["About", "/about"], ["Departments", "/departments"], ["Doctors", "/doctors"], ["Facilities", "/facilities"], ["Contact", "/contact"]]
    : [["Home", ""], ["About", "/about"], [b.depts.length > 3 ? "Services" : "Treatments", "/departments"], ["Contact", "/contact"]];
  const style = { "--c1": b.c1, "--c2": b.c2, "--soft": b.soft, "--dark": b.dark } as React.CSSProperties;
  const timing = b.open24 ? "Open 24 hours" : b.opens ? `Opens ${b.opens}` : "Call for timings";

  return (
    <div style={style} className="hc flex min-h-screen flex-col bg-white text-slate-800" lang="en">
      <div className="bg-[var(--dark)] px-4 py-1.5 text-center text-[11px] text-white/80">
        Free demo website made for <b className="text-white">{b.name}</b> by Onwebsite. Sample content: your real doctors, photos and services will replace it.
      </div>
      <div className="hidden border-b border-slate-100 bg-[var(--soft)] text-xs md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2">
          <span className="flex items-center gap-2 text-slate-600"><Icon name="clock" className="h-3.5 w-3.5" /> {timing}{b.address ? ` · ${b.address}` : ""}</span>
          <span className="flex items-center gap-4">
            {b.tel && <a href={`tel:${b.tel}`} className="flex items-center gap-1.5 font-bold text-[var(--c1)]"><Icon name="phone" className="h-3.5 w-3.5" /> {b.open24 ? "Emergency / Appointments" : "Appointments"}: {b.phone}</a>}
            <span className="text-slate-500">English | हिन्दी</span>
          </span>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link href={base} className="flex min-w-0 items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--c1)] text-base font-extrabold tracking-tight text-white">{initials(b.name).toUpperCase()}</span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[15px] font-extrabold text-[var(--dark)] sm:text-base">{b.name}</span>
              <span className="block text-[11px] font-medium text-slate-500">{b.place}</span>
            </span>
          </Link>
          <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Main">
            {nav.map(([l, p]) => (
              <Link key={l} href={base + p} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-[var(--soft)] hover:text-[var(--c1)]">{l}</Link>
            ))}
            <Link href={`${base}/book`} className="ml-2 inline-flex items-center gap-2 rounded-full bg-[var(--c1)] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-110 active:scale-95">
              <Icon name="calendar" className="h-4 w-4" /> Book Appointment
            </Link>
          </nav>
          <button className="ml-auto grid h-11 w-11 place-items-center rounded-xl border border-slate-200 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            <Icon name={open ? "x" : "menu"} />
          </button>
        </div>
        {open && (
          <div className="border-t border-slate-100 bg-white px-4 pb-4 lg:hidden">
            {nav.map(([l, p]) => (
              <Link key={l} href={base + p} onClick={() => setOpen(false)} className="flex items-center justify-between border-b border-slate-100 py-3.5 text-[15px] font-semibold">{l}<Icon name="chev" className="h-4 w-4 text-slate-400" /></Link>
            ))}
            <Link href={`${base}/book`} onClick={() => setOpen(false)} className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-[var(--c1)] py-3.5 font-bold text-white"><Icon name="calendar" className="h-4 w-4" /> Book Appointment</Link>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[var(--dark)] pb-24 text-sm text-white/75 lg:pb-0">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-sm font-extrabold text-[var(--c1)]">{initials(b.name).toUpperCase()}</span>
              <span className="font-bold leading-tight text-white">{b.name}</span>
            </div>
            {b.hi && <p className="mb-2 text-white/90">{b.hi}</p>}
            <p>Trusted care in {b.place}.</p>
            {b.hasRating && <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs"><Icon name="star" className="h-3.5 w-3.5 text-amber-300" fill /> {b.rating.toFixed(1)} on Google ({b.reviews.toLocaleString("en-IN")} reviews)</p>}
          </div>
          <div>
            <h4 className="mb-3 font-bold text-white">{b.type === "hospital" ? "Departments" : "Treatments"}</h4>
            <ul className="space-y-2">
              {b.depts.map((d) => (<li key={d.slug}><Link href={`${base}/departments/${d.slug}`} className="hover:text-white">{d.name}</Link></li>))}
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-bold text-white">Quick links</h4>
            <ul className="space-y-2">
              {[...nav, ["Book Appointment", "/book"]].map(([l, p]) => (<li key={l}><Link href={base + p} className="hover:text-white">{l}</Link></li>))}
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-bold text-white">Contact</h4>
            <ul className="space-y-2.5">
              <li className="flex gap-2"><Icon name="pin" className="mt-0.5 h-4 w-4 shrink-0" /> {b.address ? `${b.address}, ` : ""}{b.place}</li>
              {b.tel && <li className="flex gap-2"><Icon name="phone" className="mt-0.5 h-4 w-4 shrink-0" /><a href={`tel:${b.tel}`}>{b.phone}</a></li>}
              <li className="flex gap-2"><Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0" /> {timing}</li>
              <li><a href={b.mapUrl} target="_blank" rel="noreferrer" className="font-semibold text-white underline">Open in Google Maps</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/55">
          Demo website by <a href={b.demoWa} className="font-semibold text-white/80 underline">Onwebsite</a>. Medical information on this site is general and does not replace a doctor&apos;s advice. In an emergency call your nearest hospital immediately.
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-2 border-t border-slate-200 bg-white p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgba(0,0,0,.08)] lg:hidden">
        {b.tel ? <a href={`tel:${b.tel}`} className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-3 text-sm font-bold text-slate-800 active:scale-95"><Icon name="phone" className="h-4 w-4" /> Call</a> : <a href={b.mapUrl} className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-3 text-sm font-bold active:scale-95"><Icon name="pin" className="h-4 w-4" /> Map</a>}
        {b.wa ? <a href={b.wa} className="flex items-center justify-center gap-1.5 rounded-xl bg-[#25d366] py-3 text-sm font-bold text-white active:scale-95"><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a> : <Link href={`${base}/contact`} className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-3 text-sm font-bold active:scale-95">Contact</Link>}
        <Link href={`${base}/book`} className="flex items-center justify-center gap-1.5 rounded-xl bg-[var(--c1)] py-3 text-sm font-bold text-white active:scale-95"><Icon name="calendar" className="h-4 w-4" /> Book</Link>
      </div>
    </div>
  );
}
