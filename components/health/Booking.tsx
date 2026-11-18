"use client";

import { useState, useSyncExternalStore } from "react";
import Icon, { WhatsAppIcon } from "./Icon";

type Props = {
  name: string;
  tel: string;
  wa: boolean;
  open24: boolean;
  depts: { slug: string; name: string }[];
  mapUrl: string;
  initialDept?: string;
};

const SLOTS = (() => {
  const out: { label: string; group: string; mins: number }[] = [];
  for (let m = 10 * 60; m <= 19 * 60 + 30; m += 30) {
    const h = Math.floor(m / 60);
    const label = `${h > 12 ? h - 12 : h}:${String(m % 60).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
    out.push({ label, mins: m, group: h < 13 ? "Morning" : h < 17 ? "Afternoon" : "Evening" });
  }
  return out;
})();

function subscribe() { return () => {}; }
const dayKey = () => {
  const n = new Date();
  return n.toLocaleDateString("en-CA") + "|" + (n.getHours() * 60 + n.getMinutes());
};
function useNow(): string {
  return useSyncExternalStore(subscribe, dayKey, () => "");
}

export default function Booking({ name, tel, wa, open24, depts, mapUrl, initialDept }: Props) {
  const now = useNow();
  const [dept, setDept] = useState(initialDept && depts.some((d) => d.slug === initialDept) ? initialDept : depts[0]?.slug ?? "");
  const [dateIso, setDateIso] = useState("");
  const [time, setTime] = useState("");
  const [pname, setPname] = useState("");
  const [phone, setPhone] = useState("");
  const [done, setDone] = useState(false);

  const [today, mins] = now ? [now.split("|")[0], Number(now.split("|")[1])] : ["", 0];
  const days = today
    ? Array.from({ length: 14 }, (_, i) => {
        const d = new Date(today + "T00:00:00");
        d.setDate(d.getDate() + i);
        return { iso: d.toLocaleDateString("en-CA"), wd: d.toLocaleDateString("en-IN", { weekday: "short" }), dd: d.getDate(), mon: d.toLocaleDateString("en-IN", { month: "short" }) };
      })
    : [];
  const sel = dateIso || days[0]?.iso || "";
  const isToday = sel === today;
  const slots = SLOTS.filter((s) => !(isToday && s.mins <= mins + 30));
  const deptName = depts.find((d) => d.slug === dept)?.name ?? "";
  const dateNice = sel ? new Date(sel + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) : "";
  const valid = !!(dept && sel && time && pname.trim().length > 1 && phone.replace(/\D/g, "").length >= 10);
  const msg = `Hello ${name}, I would like to book an appointment.\nDepartment: ${deptName}\nDate: ${dateNice}\nTime: ${time}\nPatient name: ${pname.trim()}\nPhone: ${phone.trim()}\n(Sent from your website)`;
  const waHref = wa && tel ? `https://wa.me/${tel.slice(1)}?text=${encodeURIComponent(msg)}` : "";

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8">
        <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-emerald-600 text-white"><Icon name="check" className="h-6 w-6" /></div>
        <h3 className="text-xl font-extrabold text-emerald-900">Request ready, {pname.split(" ")[0]}!</h3>
        <p className="mt-1 text-sm text-emerald-900/80">{deptName} · {dateNice} · {time}</p>
        <p className="mt-3 text-sm text-slate-700">Send it to {name} on WhatsApp so the front desk can confirm your slot. This is a request until the team confirms it.</p>
        <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-white p-4 text-xs leading-relaxed text-slate-700 shadow-sm">{msg}</pre>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          {waHref && <a href={waHref} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25d366] px-6 py-3.5 font-bold text-white active:scale-95"><WhatsAppIcon /> Send on WhatsApp</a>}
          {tel && <a href={`tel:${tel}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-slate-800 ring-1 ring-slate-300 active:scale-95"><Icon name="phone" className="h-4 w-4" /> Call to confirm</a>}
          {!tel && <a href={mapUrl} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold ring-1 ring-slate-300">Find us on Google Maps</a>}
          <button onClick={() => { setDone(false); setTime(""); }} className="rounded-xl px-6 py-3.5 font-semibold text-slate-600 underline">Change</button>
        </div>
      </div>
    );
  }

  const groups = ["Morning", "Afternoon", "Evening"];
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (valid) setDone(true); }} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="space-y-6">
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-800">1. Choose department</label>
          <select value={dept} onChange={(e) => setDept(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-[15px] outline-none focus:border-[var(--c1)] focus:ring-2 focus:ring-[var(--c1)]/20">
            {depts.map((d) => (<option key={d.slug} value={d.slug}>{d.name}</option>))}
          </select>
        </div>
        <div className="min-w-0">
          <span className="mb-2 block text-sm font-bold text-slate-800">2. Pick a date</span>
          <div className="-mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 pb-2" role="radiogroup" aria-label="Date">
            {days.map((d) => (
              <button type="button" key={d.iso} role="radio" aria-checked={sel === d.iso} onClick={() => { setDateIso(d.iso); setTime(""); }} className={`flex w-16 shrink-0 flex-col items-center rounded-xl border py-2.5 transition active:scale-95 ${sel === d.iso ? "border-[var(--c1)] bg-[var(--c1)] text-white" : "border-slate-200 bg-white hover:border-[var(--c1)]"}`}>
                <span className="text-[11px] font-semibold opacity-80">{d.wd}</span>
                <span className="text-lg font-extrabold leading-none">{d.dd}</span>
                <span className="text-[11px] opacity-80">{d.mon}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="mb-2 block text-sm font-bold text-slate-800">3. Pick a time</span>
          {slots.length === 0 && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">No more slots today. Please choose another date{open24 ? " or call for emergency care" : ""}.</p>}
          {groups.map((g) => {
            const list = slots.filter((s) => s.group === g);
            if (!list.length) return null;
            return (
              <div key={g} className="mb-3">
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{g}</p>
                <div className="flex flex-wrap gap-2">
                  {list.map((s) => (
                    <button type="button" key={s.label} onClick={() => setTime(s.label)} aria-pressed={time === s.label} className={`rounded-lg border px-3 py-2 text-sm font-semibold transition active:scale-95 ${time === s.label ? "border-[var(--c1)] bg-[var(--c1)] text-white" : "border-slate-200 hover:border-[var(--c1)]"}`}>{s.label}</button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pn" className="mb-2 block text-sm font-bold text-slate-800">4. Patient name</label>
            <input id="pn" value={pname} onChange={(e) => setPname(e.target.value)} autoComplete="name" placeholder="Full name" className="w-full rounded-xl border border-slate-300 px-4 py-3.5 text-[15px] outline-none focus:border-[var(--c1)] focus:ring-2 focus:ring-[var(--c1)]/20" />
          </div>
          <div>
            <label htmlFor="ph" className="mb-2 block text-sm font-bold text-slate-800">Mobile number</label>
            <input id="ph" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" className="w-full rounded-xl border border-slate-300 px-4 py-3.5 text-[15px] outline-none focus:border-[var(--c1)] focus:ring-2 focus:ring-[var(--c1)]/20" />
          </div>
        </div>
        <button disabled={!valid} className="w-full rounded-xl bg-[var(--c1)] py-4 text-base font-bold text-white transition enabled:active:scale-[.98] disabled:opacity-40">Request appointment</button>
        <p className="text-center text-xs text-slate-500">Nothing is booked until {name} confirms by WhatsApp or phone.</p>
      </div>
    </form>
  );
}
