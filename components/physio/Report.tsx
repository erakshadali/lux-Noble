"use client";

import { useMemo, useState } from "react";
import { useBookings, useMode } from "@/lib/physio/bookings";
import { useNow } from "@/lib/physio/clock";
import { CLINIC, fmtWeekday, money, treatmentById } from "@/lib/physio/content";
import { buildReport, monthOf, sampleBookings, shiftMonth, type Report as R } from "@/lib/physio/report";
import { T, useLang } from "./PhysioLang";
import { LoginGate } from "./Dashboard";
import { Icon, type PhIcon } from "./Icon";

function insights(r: R): { en: string; ar: string }[] {
  const out: { en: string; ar: string }[] = [];
  if (r.afterHours > 0) out.push({ en: `${r.afterHours} booking request${r.afterHours > 1 ? "s" : ""} came in while the clinic was closed. Nobody had to answer the phone for them.`, ar: `وصل ${r.afterHours} طلب حجز أثناء إغلاق العيادة، دون أن يضطر أحد للرد على الهاتف.` });
  if (r.viaAssistant > 0) out.push({ en: `${r.viaAssistant} appointment${r.viaAssistant > 1 ? "s were" : " was"} booked through the AI assistant.`, ar: `تم حجز ${r.viaAssistant} موعد عبر المساعد الذكي.` });
  if (r.reminders > 0) out.push({ en: `${r.reminders} reminder${r.reminders > 1 ? "s" : ""} sent to patients before their visit.`, ar: `تم إرسال ${r.reminders} تذكير للمرضى قبل مواعيدهم.` });
  if (r.reviewAsks > 0) out.push({ en: `${r.reviewAsks} patient${r.reviewAsks > 1 ? "s were" : " was"} asked for a Google review after the visit.`, ar: `تم طلب تقييم جوجل من ${r.reviewAsks} مريض بعد الزيارة.` });
  if (r.noShowRate !== null) out.push({ en: `No-show rate: ${r.noShowRate}% of visits marked as done or no-show.`, ar: `نسبة الغياب: ${r.noShowRate}% من الزيارات المسجلة.` });
  return out;
}

export function Report() {
  const lang = useLang();
  const now = useNow();
  const stored = useBookings();
  const { mode, authed } = useMode();
  const [month, setMonth] = useState<string | null>(null);
  const [sample, setSample] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);

  const cur = month ?? (now ? monthOf(now) : null);
  const real = useMemo(() => (cur ? buildReport(stored, cur) : null), [stored, cur]);
  const useSample = sample ?? (real ? real.received === 0 && mode !== "clinic" : false);
  const data = useMemo(() => {
    if (!cur) return null;
    return useSample ? buildReport(sampleBookings(cur), cur) : real;
  }, [cur, useSample, real]);

  if (mode === "clinic" && !authed) return <LoginGate />;
  if (!cur || !data) return <div className="min-h-[60vh] bg-[var(--bg)]" />;

  const [y, m] = cur.split("-").map(Number);
  const label = new Date(y, m - 1, 1).toLocaleDateString(lang === "ar" ? "ar-OM-u-ca-gregory-nu-latn" : "en-GB", { month: "long", year: "numeric" });
  const delta = data.prevReceived ? Math.round(((data.received - data.prevReceived) / data.prevReceived) * 100) : null;
  const maxW = Math.max(1, ...data.byWeekday);
  const maxT = Math.max(1, ...data.topTreatments.map((t) => t.n));
  const kpis: { icon: PhIcon; en: string; ar: string; v: string }[] = [
    { icon: "calendar", en: "Appointments", ar: "المواعيد", v: String(data.received) },
    { icon: "check", en: "Visits completed", ar: "زيارات مكتملة", v: String(data.completed) },
    { icon: "clock", en: "Booked after closing", ar: "حجز بعد الإغلاق", v: String(data.afterHours) },
    { icon: "bell", en: "Reminders sent", ar: "تذكيرات مرسلة", v: String(data.reminders) },
    { icon: "star", en: "Review requests", ar: "طلبات تقييم", v: String(data.reviewAsks) },
    { icon: "chart", en: "Est. value of visits", ar: "قيمة الزيارات (تقديرية)", v: money(data.estValue, lang) },
  ];
  const text = lang === "ar"
    ? `${CLINIC.name} - تقرير ${label}\nالمواعيد: ${data.received} | المكتملة: ${data.completed} | بعد الإغلاق: ${data.afterHours} | التذكيرات: ${data.reminders} | طلبات التقييم: ${data.reviewAsks}`
    : `${CLINIC.name} - ${label} report\nAppointments: ${data.received} | Completed: ${data.completed} | Booked after closing: ${data.afterHours} | Reminders: ${data.reminders} | Review requests: ${data.reviewAsks}`;
  const nextDisabled = !!now && cur >= monthOf(now);

  return (
    <div className="bg-[var(--bg)]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <span className="mb-3 inline-block rounded-full bg-[var(--tint)] px-3 py-1 text-xs font-bold text-[var(--brand-d)]"><T en="Monthly report" ar="التقرير الشهري" /></span>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">{CLINIC.name} · {label}</h1>
            <p className="mt-1 text-[var(--ink)]/65"><T en="What the booking system did for your clinic this month." ar="ماذا فعل نظام الحجز لعيادتك هذا الشهر." /></p>
          </div>
          <div className="ph-noprint flex flex-wrap items-center gap-2">
            <button type="button" aria-label="Previous month" onClick={() => setMonth(shiftMonth(cur, -1))} className="grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] bg-white hover:border-[var(--brand)]"><Icon name="chevron" className="h-4 w-4 rotate-90 rtl:-rotate-90" /></button>
            <button type="button" aria-label="Next month" disabled={nextDisabled} onClick={() => setMonth(shiftMonth(cur, 1))} className="grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] bg-white hover:border-[var(--brand)] disabled:opacity-40"><Icon name="chevron" className="h-4 w-4 -rotate-90 rtl:rotate-90" /></button>
            <button type="button" onClick={() => window.print()} className="ph-btn ph-btn-ghost !min-h-11 !px-4 !py-2 text-sm"><Icon name="chart" className="h-4 w-4" /><T en="Print / save PDF" ar="طباعة / حفظ PDF" /></button>
            <button type="button" onClick={() => { void navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); }} className="ph-btn ph-btn-wa !min-h-11 !px-4 !py-2 text-sm"><Icon name="whatsapp" className="h-4 w-4" />{copied ? <T en="Copied" ar="تم النسخ" /> : <T en="Copy for WhatsApp" ar="نسخ لواتساب" />}</button>
          </div>
        </div>

        {useSample && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span><b><T en="SAMPLE DATA." ar="بيانات نموذجية." /></b> <T en="These numbers are made up to show how your report will look. Real bookings replace them automatically." ar="هذه الأرقام وهمية لعرض شكل تقريرك. تحل الحجوزات الحقيقية محلها تلقائياً." /></span>
            {mode !== "clinic" && real && real.received > 0 && <button type="button" onClick={() => setSample(false)} className="font-bold underline"><T en="Show my own test bookings" ar="اعرض حجوزاتي التجريبية" /></button>}
          </div>
        )}
        {!useSample && mode !== "clinic" && (
          <p className="ph-noprint mt-4 text-sm"><button type="button" onClick={() => setSample(true)} className="font-semibold text-[var(--brand-d)] underline"><T en="Show sample data" ar="اعرض بيانات نموذجية" /></button></p>
        )}
        {!useSample && data.received === 0 && <p className="mt-6 rounded-2xl border border-[var(--line)] bg-white p-6 text-center text-[var(--ink)]/65"><T en="No appointments in this month yet." ar="لا توجد مواعيد في هذا الشهر بعد." /></p>}

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {kpis.map((k) => (
            <div key={k.en} className="ph-lift relative overflow-hidden rounded-2xl border border-[var(--line)] bg-gradient-to-br from-white to-[var(--tint)]/60 p-4 shadow-[0_16px_34px_-26px_rgba(8,120,70,.6)] sm:p-5">
              <span className="ph-grad grid h-10 w-10 place-items-center rounded-xl text-white"><Icon name={k.icon} /></span>
              <p className="mt-3 text-2xl font-extrabold sm:text-3xl">{k.v}</p>
              <p className="text-xs text-[var(--ink)]/60 sm:text-sm"><T en={k.en} ar={k.ar} /></p>
              {k.en === "Appointments" && delta !== null && <p className={`mt-1 text-xs font-bold ${delta >= 0 ? "text-emerald-600" : "text-red-600"}`}>{delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}% <T en="vs last month" ar="عن الشهر الماضي" /></p>}
            </div>
          ))}
        </div>

        {insights(data).length > 0 && (
          <div className="mt-6 rounded-3xl border border-[var(--line)] bg-white p-5 sm:p-7">
            <h2 className="text-lg font-bold"><T en="In plain words" ar="بكلمات بسيطة" /></h2>
            <ul className="mt-3 space-y-2.5">
              {insights(data).map((x) => (
                <li key={x.en} className="flex gap-3 text-[15px] leading-relaxed"><span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--tint)] text-[var(--brand-d)]"><Icon name="check" className="h-3 w-3" /></span>{lang === "ar" ? x.ar : x.en}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-[var(--line)] bg-white p-5 sm:p-7">
            <h2 className="text-lg font-bold"><T en="Most booked treatments" ar="العلاجات الأكثر حجزاً" /></h2>
            <ul className="mt-4 space-y-3">
              {data.topTreatments.length === 0 && <li className="text-sm text-[var(--ink)]/55">–</li>}
              {data.topTreatments.map((t) => (
                <li key={t.id}>
                  <div className="flex justify-between text-sm font-semibold"><span>{treatmentById(t.id)?.name[lang]}</span><span>{t.n}</span></div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[var(--tint)]"><div className="ph-grad h-full rounded-full" style={{ width: `${(t.n / maxT) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-[var(--line)] bg-white p-5 sm:p-7">
            <h2 className="text-lg font-bold"><T en="Busiest days" ar="أكثر الأيام ازدحاماً" /></h2>
            <div className="mt-4 flex h-40 items-end gap-2">
              {data.byWeekday.map((n, i) => (
                <div key={i} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-xs font-bold">{n || ""}</span>
                  <div className="ph-grad w-full rounded-t-lg" style={{ height: `${Math.max(n ? 6 : 2, (n / maxW) * 100)}%`, opacity: n ? 1 : 0.25 }} />
                  <span className="text-[10px] font-semibold text-[var(--ink)]/60 sm:text-xs">{fmtWeekday(i, lang).slice(0, 3)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[var(--ink)]/50">
          <T en="Numbers come from your own bookings. “Est. value” adds the starting price of each completed visit, so the real amount can be higher or lower. Booked-after-closing uses your clinic's local time and opening hours." ar="الأرقام من حجوزاتكم الفعلية. «القيمة التقديرية» تجمع السعر الابتدائي لكل زيارة مكتملة، لذا قد يختلف المبلغ الفعلي. «بعد الإغلاق» حسب التوقيت المحلي للعيادة وساعات عملكم." />
        </p>
      </div>
    </div>
  );
}
