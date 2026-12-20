"use client";

import Link from "next/link";
import { useMemo } from "react";
import { clearBookings, useBookings } from "@/lib/amana/bookings";
import { useNow } from "@/lib/amana/clock";
import { BASE, CLINIC, fmtDay, fmtTime, isoDay, nextOpenDays, parseDay, treatmentById, waLink } from "@/lib/amana/content";
import { LangToggle, T, useLang } from "./AmanaLang";
import { Icon, Logo } from "./Icon";

type Row = { key: string; day: string; time: string; name: string; phone: string; service: string; source: "website" | "assistant" | "whatsapp"; sample: boolean; ref?: string };

const SAMPLE: { name: string; phone: string; service: string; time: string; source: Row["source"]; dayIdx: number }[] = [
  { name: "Sample patient A", phone: "+968 9000 0001", service: "checkup", time: "09:30", source: "whatsapp", dayIdx: 0 },
  { name: "Sample patient B", phone: "+968 9000 0002", service: "whitening", time: "17:00", source: "assistant", dayIdx: 0 },
  { name: "Sample patient C", phone: "+968 9000 0003", service: "kids", time: "10:30", source: "website", dayIdx: 1 },
  { name: "Sample patient D", phone: "+968 9000 0004", service: "rootcanal", time: "16:30", source: "whatsapp", dayIdx: 1 },
  { name: "Sample patient E", phone: "+968 9000 0005", service: "braces", time: "18:00", source: "assistant", dayIdx: 2 },
];

export function Dashboard() {
  const lang = useLang();
  const now = useNow();
  const stored = useBookings();

  const rows = useMemo<Row[]>(() => {
    if (!now) return [];
    const days = nextOpenDays(now, 3);
    const sample: Row[] = SAMPLE.filter((s) => days[s.dayIdx]).map((s, i) => ({
      key: `s${i}`,
      day: isoDay(days[s.dayIdx]),
      time: s.time,
      name: s.name,
      phone: s.phone,
      service: s.service,
      source: s.source,
      sample: true,
    }));
    const mine: Row[] = stored.map((b) => ({ key: b.id, day: b.day, time: b.time, name: b.name, phone: b.phone, service: b.service, source: b.source, sample: false, ref: b.ref }));
    return [...mine, ...sample].sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`));
  }, [now, stored]);

  const todayIso = now ? isoDay(now) : "";
  const todayCount = rows.filter((r) => r.day === todayIso).length;
  const viaAssistant = rows.filter((r) => r.source !== "website").length;
  const srcLabel = (s: Row["source"]) =>
    s === "whatsapp" ? (lang === "ar" ? "واتساب" : "WhatsApp") : s === "assistant" ? (lang === "ar" ? "المساعد" : "Assistant") : lang === "ar" ? "الموقع" : "Website";

  const stats = [
    { en: "Upcoming appointments", ar: "المواعيد القادمة", v: rows.length, icon: "calendar" as const },
    { en: "Today", ar: "اليوم", v: todayCount, icon: "clock" as const },
    { en: "Booked by assistant / WhatsApp", ar: "عبر المساعد / واتساب", v: viaAssistant, icon: "chat" as const },
    { en: "Reminders queued", ar: "تذكيرات مجدولة", v: rows.length, icon: "bell" as const },
  ];

  return (
    <div className="min-h-dvh bg-[var(--bg)]">
      <header className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link href={BASE} className="flex items-center gap-2.5">
            <Logo className="h-9 w-9" />
            <span className="text-lg font-extrabold tracking-tight">Amana <span className="text-[var(--teal)]">Dental</span></span>
          </Link>
          <span className="ms-2 hidden rounded-full bg-[var(--mint)] px-3 py-1 text-xs font-bold text-[var(--teal-d)] sm:inline"><T en="Doctor dashboard · demo" ar="لوحة الطبيب · تجريبية" /></span>
          <div className="ms-auto flex items-center gap-2">
            <LangToggle />
            <Link href={BASE} className="am-btn am-btn-ghost !min-h-10 !px-4 !py-2 text-sm"><T en="Back to site" ar="العودة للموقع" /></Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl"><T en="Today at the clinic" ar="اليوم في العيادة" /></h1>
        <p className="mt-1 text-[var(--ink)]/65"><T en="Every booking from the website and WhatsApp assistant appears here automatically." ar="كل حجز من الموقع ومساعد واتساب يظهر هنا تلقائياً." /></p>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.en} className="rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--mint)] text-[var(--teal-d)]"><Icon name={s.icon} /></span>
              <p className="mt-3 text-3xl font-extrabold">{s.v}</p>
              <p className="text-xs text-[var(--ink)]/60 sm:text-sm"><T en={s.en} ar={s.ar} /></p>
            </div>
          ))}
        </div>

        <div className="mt-6 overflow-hidden rounded-3xl border border-[var(--line)] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
            <h2 className="text-lg font-bold"><T en="Appointments" ar="المواعيد" /></h2>
            {stored.length > 0 && (
              <button type="button" onClick={clearBookings} className="text-sm font-semibold text-red-600 hover:underline"><T en="Clear my test bookings" ar="مسح حجوزاتي التجريبية" /></button>
            )}
          </div>
          {rows.length === 0 ? (
            <p className="px-5 py-10 text-center text-[var(--ink)]/55"><T en="Loading…" ar="جارٍ التحميل…" /></p>
          ) : (
            <ul className="divide-y divide-[var(--line)]">
              {rows.map((r) => (
                <li key={r.key} className="grid gap-3 px-5 py-4 sm:grid-cols-[150px_1fr_auto] sm:items-center">
                  <div>
                    <p className="font-bold">{fmtTime(r.time, lang)}</p>
                    <p className="text-sm text-[var(--ink)]/60">{fmtDay(parseDay(r.day), lang)}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-semibold">
                      {r.name}
                      {r.sample ? (
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-bold text-gray-500"><T en="SAMPLE" ar="نموذج" /></span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700"><T en="YOUR TEST" ar="تجربتك" /></span>
                      )}
                    </p>
                    <p className="text-sm text-[var(--ink)]/65">
                      {treatmentById(r.service)?.name[lang]} · {srcLabel(r.source)}
                      {r.ref && <span dir="ltr" className="ms-2 font-mono text-xs">{r.ref}</span>}
                    </p>
                  </div>
                  {!r.sample && (
                    <a
                      href={waLink(`Hello ${r.name}, this is Amana Dental confirming your appointment on ${r.day} at ${r.time}.`)}
                      target="_blank"
                      rel="noreferrer"
                      className="am-btn am-btn-ghost !min-h-10 !px-4 !py-2 text-sm"
                    >
                      <Icon name="whatsapp" className="h-4 w-4" /><T en="Message" ar="راسل" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-[var(--ink)]/50">
          <T en={`Demo only. Sample rows are made up; your own test bookings are stored in this browser. Clinic phone: ${CLINIC.phone}.`} ar={`عرض تجريبي فقط. الصفوف النموذجية وهمية، وحجوزاتك التجريبية محفوظة في هذا المتصفح. هاتف العيادة: ${CLINIC.phone}.`} />
        </p>
      </main>
    </div>
  );
}
