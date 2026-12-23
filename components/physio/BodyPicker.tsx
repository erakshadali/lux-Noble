"use client";

import Link from "next/link";
import { useState } from "react";
import { BASE, money, treatmentById } from "@/lib/physio/content";
import { openChat } from "@/lib/physio/clock";
import { T, useLang } from "./PhysioLang";
import { Icon } from "./Icon";

type Area = { id: string; x: number; y: number; en: string; ar: string; svc: string };

// Tappable body map: the visitor taps where it hurts and gets the matching treatment, price and a one-tap booking.
const AREAS: Area[] = [
  { id: "neck", x: 100, y: 70, en: "Neck", ar: "الرقبة", svc: "neck" },
  { id: "shL", x: 58, y: 96, en: "Shoulder", ar: "الكتف", svc: "neck" },
  { id: "shR", x: 142, y: 96, en: "Shoulder", ar: "الكتف", svc: "neck" },
  { id: "back", x: 100, y: 142, en: "Back / spine", ar: "الظهر", svc: "back" },
  { id: "hip", x: 100, y: 204, en: "Hip", ar: "الورك", svc: "back" },
  { id: "kneeL", x: 80, y: 292, en: "Knee", ar: "الركبة", svc: "sports" },
  { id: "kneeR", x: 120, y: 292, en: "Knee", ar: "الركبة", svc: "sports" },
  { id: "ankleL", x: 78, y: 378, en: "Ankle / foot", ar: "الكاحل", svc: "sports" },
  { id: "ankleR", x: 122, y: 378, en: "Ankle / foot", ar: "الكاحل", svc: "sports" },
];

const OTHER = [
  { svc: "postop", en: "After surgery / fracture", ar: "بعد جراحة أو كسر" },
  { svc: "neuro", en: "Stroke / nerves", ar: "سكتة / أعصاب" },
  { svc: "kids", en: "My child", ar: "طفلي" },
  { svc: "assessment", en: "Not sure", ar: "لست متأكداً" },
];

export function BodyPicker() {
  const lang = useLang();
  const [area, setArea] = useState<string>("back");
  const [svcId, setSvcId] = useState<string>("back");
  const t = treatmentById(svcId);
  const picked = AREAS.find((a) => a.id === area);

  const pick = (a: Area) => { setArea(a.id); setSvcId(a.svc); };
  const pickOther = (svc: string) => { setArea(""); setSvcId(svc); };

  return (
    <div className="ph-pick w-full max-w-[460px] justify-self-center">
      <p className="ph-pick-q"><T en="Where does it hurt?" ar="أين تشعر بالألم؟" /></p>
      <div className="grid grid-cols-[0.72fr_1fr] items-center gap-3">
        <svg viewBox="0 0 200 420" className="mx-auto h-auto w-full max-w-[170px]" role="group" aria-label="Body map">
          <g fill="#dcf3e6">
            <circle cx="100" cy="34" r="22" />
            <rect x="90" y="52" width="20" height="22" rx="8" />
            <path d="M52 84c10-8 28-12 48-12s38 4 48 12l10 66-20 6-6-44-8 54 4 70H72l4-70-8-54-6 44-20-6 10-66z" />
            <rect x="72" y="214" width="26" height="150" rx="13" />
            <rect x="102" y="214" width="26" height="150" rx="13" />
            <rect x="70" y="362" width="30" height="34" rx="12" />
            <rect x="100" y="362" width="30" height="34" rx="12" />
          </g>
          {AREAS.map((a) => (
            <g key={a.id} onClick={() => pick(a)} role="button" tabIndex={0} aria-label={a.en} aria-pressed={area === a.id} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(a); } }} className="cursor-pointer outline-none">
              <circle cx={a.x} cy={a.y} r="17" fill="transparent" />
              {area !== a.id && <circle cx={a.x} cy={a.y} r="8" className="ph-ring" />}
              <circle cx={a.x} cy={a.y} r={area === a.id ? 11 : 8} className={area === a.id ? "ph-dot ph-dot-on ph-pulse-dot" : "ph-dot"} />
            </g>
          ))}
        </svg>
        <div className="space-y-2">
          <p className="text-[13px] font-semibold text-[var(--ink)]/60">
            {picked ? <><T en="You tapped:" ar="اخترت:" /> <b className="text-[var(--ink)]">{lang === "ar" ? picked.ar : picked.en}</b></> : <T en="Tap a spot on the body, or choose below." ar="اضغط على مكان الألم أو اختر أدناه." />}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {OTHER.map((o) => (
              <button key={o.svc} type="button" onClick={() => pickOther(o.svc)} className={`ph-chip ${!area && svcId === o.svc ? "ph-chip-on" : ""}`}>{lang === "ar" ? o.ar : o.en}</button>
            ))}
          </div>
        </div>
      </div>
      {t && (
        <div className="ph-pick-card ph-pop" key={t.id} aria-live="polite">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--deep)] text-[var(--ink-on)]"><Icon name={t.icon} className="h-6 w-6" /></span>
            <div className="min-w-0">
              <p className="font-extrabold leading-snug">{t.name[lang]}</p>
              <p className="mt-1 text-[13.5px] leading-snug text-[var(--ink)]/70">{t.desc[lang]}</p>
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-sm">
            <span className="font-bold"><span className="font-medium text-[var(--ink)]/55"><T en="from " ar="من " /></span>{money(t.from, lang)}</span>
            <span className="text-[var(--ink)]/60">{t.mins} <T en="min" ar="دقيقة" /></span>
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href={`${BASE}/book?service=${t.id}`} className="ph-btn ph-btn-primary !min-h-11 !px-3 !py-2 text-sm"><Icon name="calendar" className="h-4 w-4" /><T en="Book it" ar="احجز" /></Link>
            <button type="button" onClick={() => openChat(`svc:${t.id}`)} className="ph-btn ph-btn-ghost !min-h-11 !px-3 !py-2 text-sm"><Icon name="chat" className="h-4 w-4" /><T en="Ask assistant" ar="اسأل المساعد" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
