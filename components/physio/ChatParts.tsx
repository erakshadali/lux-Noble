"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Msg } from "@/lib/physio/assistant";
import { BASE, CLINIC, money, treatmentById, waLink, type Lang } from "@/lib/physio/content";
import { Icon } from "./Icon";

// Swipeable treatment cards inside the chat.
export function TreatmentCards({ ids, lang, onBook, onAsk }: { ids: string[]; lang: Lang; onBook: (id: string) => void; onAsk: (name: string) => void }) {
  const ar = lang === "ar";
  return (
    <div className="ph-cards">
      {ids.map((id) => {
        const t = treatmentById(id);
        if (!t) return null;
        return (
          <div key={id} className="ph-card">
            <Link href={`${BASE}/treatments/${id}`} className="ph-grad flex h-16 items-center justify-between px-3 text-white">
              <Icon name={t.icon} className="h-8 w-8" />
              <span className="rounded-full bg-black/25 px-2 py-0.5 text-[11px] font-semibold">
                {t.mins} {ar ? "دقيقة" : "min"}
              </span>
            </Link>
            <div className="flex flex-1 flex-col gap-1 p-3">
              <p className="text-[14px] font-bold leading-snug">{t.name[lang]}</p>
              <p className="mb-2 text-[13px] text-[var(--brand-d)]">
                {ar ? "من" : "From"} <b className="text-[15px]">{money(t.from, lang)}</b>
                {CLINIC.demo && <span className="text-[11px] text-[var(--ink)]/50"> {ar ? "(نموذجي)" : "(sample)"}</span>}
              </p>
              <div className="mt-auto flex gap-1.5">
                <button type="button" onClick={() => onBook(id)} className="flex-1 rounded-full bg-[var(--brand)] px-2 py-2 text-[12.5px] font-bold text-white">{ar ? "احجز" : "Book"}</button>
                <button type="button" onClick={() => onAsk(t.name[lang])} className="flex-1 rounded-full border border-[var(--brand)]/40 px-2 py-2 text-[12.5px] font-bold text-[var(--brand-d)]">{ar ? "اسأل" : "Ask"}</button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// "Call me back" form. Saved to the clinic dashboard; without a database it falls back to WhatsApp.
export function LeadCard({ lead, lang }: { lead: NonNullable<Msg["lead"]>; lang: Lang }) {
  const ar = lang === "ar";
  const [name, setName] = useState(lead.name);
  const [phone, setPhone] = useState(lead.phone);
  const [state, setState] = useState<"form" | "sending" | "sent" | "offline">("form");
  const [error, setError] = useState("");
  const wa = waLink(ar ? `مرحباً ${CLINIC.nameAr}، أنا ${name}، رقمي ${phone}. أرجو الاتصال بي.` : `Hello ${CLINIC.name}, I am ${name}, my number is ${phone}. Please contact me.`);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2 || !/^\+?\d{7,15}$/.test(phone.replace(/[\s\-()]/g, ""))) return setError(ar ? "أدخل اسمك ورقماً صحيحاً مع رمز الدولة" : "Enter your name and a number with country code");
    setError("");
    setState("sending");
    const res = await fetch("/api/physio/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, phone, service: lead.service, note: lead.note, lang }) }).catch(() => null);
    if (res?.ok) return setState("sent");
    if (res?.status === 503) return setState("offline");
    setState("form");
    setError(ar ? "تعذر الإرسال. حاول لاحقاً أو راسلنا عبر واتساب." : "Could not send. Try again later or use WhatsApp.");
  }

  if (state === "sent" || state === "offline")
    return (
      <div className="mt-2 rounded-2xl border border-emerald-300 bg-emerald-50 p-3 text-[13px] text-emerald-900">
        <p className="font-semibold">{state === "sent" ? (ar ? "تم إرسال طلبك. ستتواصل معك العيادة." : "Request sent. The clinic will contact you.") : ar ? "أرسل طلبك عبر واتساب:" : "Send your request on WhatsApp:"}</p>
        <a href={wa} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#25d366] px-3 py-2 font-bold text-[#063d1d]">
          <Icon name="whatsapp" className="h-4 w-4" />WhatsApp
        </a>
      </div>
    );
  const input = "w-full min-w-0 rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-base outline-none focus:border-[var(--brand)]";
  return (
    <form onSubmit={submit} className="mt-2 space-y-2 rounded-2xl border border-[var(--brand)]/30 bg-[var(--tint)]/60 p-3">
      <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" aria-label={ar ? "الاسم" : "Name"} placeholder={ar ? "الاسم" : "Name"} className={input} />
      <input value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} inputMode="tel" autoComplete="tel" dir="ltr" aria-label={ar ? "الهاتف" : "Phone"} placeholder={CLINIC.phoneHint} className={input} />
      {error && <p role="alert" className="text-[12.5px] font-semibold text-red-600">{error}</p>}
      <button type="submit" disabled={state === "sending"} className="w-full rounded-full bg-[var(--brand)] py-2.5 text-[13.5px] font-bold text-white disabled:opacity-60">
        {state === "sending" ? (ar ? "جارٍ الإرسال…" : "Sending…") : ar ? "أرسل للعيادة" : "Send to the clinic"}
      </button>
    </form>
  );
}

// Types the AI answer out, unless the visitor prefers reduced motion. Tap to show it all.
export function Typed({ text, onTick }: { text: string; onTick: () => void }) {
  const [n, setN] = useState(() => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? text.length : 0));
  const tick = useRef(onTick);
  useEffect(() => {
    tick.current = onTick;
  }, [onTick]);
  useEffect(() => {
    tick.current();
    if (n >= text.length) return;
    const id = window.setTimeout(() => setN((v) => v + Math.max(2, Math.ceil(text.length / 90))), 16);
    return () => window.clearTimeout(id);
  }, [n, text]);
  return <span onClick={() => setN(text.length)}>{text.slice(0, n)}</span>;
}

type Rec = {
  lang: string;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void;
  onerror: () => void;
};
const recognition = () => {
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};
const noSubscribe = () => () => {};

// Voice input. Hidden in browsers without speech recognition.
export function MicButton({ lang, onText }: { lang: Lang; onText: (t: string) => void }) {
  const supported = useSyncExternalStore(noSubscribe, () => !!recognition(), () => false);
  const [on, setOn] = useState(false);
  const rec = useRef<Rec | null>(null);
  useEffect(() => () => rec.current?.stop(), []);
  if (!supported) return null;
  function toggle() {
    if (on) return rec.current?.stop();
    const SR = recognition()!;
    const r = new SR();
    r.lang = lang === "ar" ? "ar-OM" : "en-US";
    r.interimResults = true;
    r.onresult = (e) => onText(Array.from(e.results).map((x) => x[0].transcript).join(""));
    r.onend = () => setOn(false);
    r.onerror = () => setOn(false);
    rec.current = r;
    try {
      r.start();
      setOn(true);
    } catch {}
  }
  return (
    <button type="button" onClick={toggle} aria-pressed={on} aria-label={lang === "ar" ? "تحدث" : "Speak"} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition ${on ? "animate-pulse bg-red-600 text-white" : "bg-[var(--tint)] text-[var(--brand-d)]"}`}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </svg>
    </button>
  );
}
