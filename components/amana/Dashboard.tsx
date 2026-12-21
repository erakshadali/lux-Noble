"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { clearBookings, login, logout, markSent, onNewBooking, setStatus, useBookings, useMode, type Booking, type Status } from "@/lib/amana/bookings";
import { useNow } from "@/lib/amana/clock";
import { BASE, CLINIC, fmtDay, fmtTime, isoDay, nextOpenDays, parseDay, reminderText, reviewText, treatmentById } from "@/lib/amana/content";
import { T, useLang } from "./AmanaLang";
import { Icon } from "./Icon";

type Row = { id?: string; status?: Status; key: string; day: string; time: string; name: string; phone: string; service: string; source: "website" | "assistant" | "whatsapp"; sample: boolean; ref?: string };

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
  const { mode, authed } = useMode();
  const realDb = mode === "demo" || mode === "clinic";
  const [alert, setAlert] = useState<Booking | null>(null);
  useEffect(() => { const off = onNewBooking((b) => { setAlert(b); try { new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAABErAAABAAgAZGF0YQAAAAA=").play().catch(() => {}); } catch {} }); return () => { off(); }; }, []);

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
    const mine: Row[] = stored.filter((b) => b.status !== "cancelled").map((b) => ({ id: b.id, status: b.status, key: b.id, day: b.day, time: b.time, name: b.name, phone: b.phone, service: b.service, source: b.source, sample: false, ref: b.ref }));
    return [...mine, ...(realDb ? [] : sample)].sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`));
  }, [now, stored, realDb]);

  const todayIso = now ? isoDay(now) : "";
  const tomorrowIso = now ? isoDay(new Date(now.getTime() + 86400000)) : "";
  const wa = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
  const reminders = stored.filter((b) => !b.remindedAt && (b.status ?? "new") !== "cancelled" && (b.status ?? "new") !== "done" && (b.status ?? "new") !== "noshow" && b.day >= todayIso && b.day <= tomorrowIso);
  const reviews = stored.filter((b) => b.status === "done" && !b.reviewAskedAt);
  const todayCount = rows.filter((r) => r.day === todayIso).length;
  const viaAssistant = rows.filter((r) => r.source !== "website").length;
  const srcLabel = (s: Row["source"]) =>
    s === "whatsapp" ? (lang === "ar" ? "واتساب" : "WhatsApp") : s === "assistant" ? (lang === "ar" ? "المساعد" : "Assistant") : lang === "ar" ? "الموقع" : "Website";

  const stats = [
    { en: "Upcoming appointments", ar: "المواعيد القادمة", v: rows.length, icon: "calendar" as const },
    { en: "Today", ar: "اليوم", v: todayCount, icon: "clock" as const },
    { en: "Booked by assistant / WhatsApp", ar: "عبر المساعد / واتساب", v: viaAssistant, icon: "chat" as const },
    { en: "Waiting to confirm", ar: "بانتظار التأكيد", v: rows.filter((r) => !r.sample && (r.status ?? "new") === "new").length, icon: "bell" as const },
  ];

  if (mode === "unknown") return <div className="min-h-[60vh] bg-[var(--bg)]" />; // wait for the server to say which mode this is
  if (mode === "clinic" && !authed) return <LoginGate />;

  return (
    <div className="bg-[var(--bg)]">

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <span className="mb-3 inline-block rounded-full bg-[var(--mint)] px-3 py-1 text-xs font-bold text-[var(--teal-d)]"><T en={CLINIC.demo ? "Doctor dashboard · demo" : "Doctor dashboard"} ar={CLINIC.demo ? "لوحة الطبيب · تجريبية" : "لوحة الطبيب"} /></span>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl"><T en="Today at the clinic" ar="اليوم في العيادة" /></h1>
          <Link href={`${BASE}/report`} className="am-btn am-btn-ghost !min-h-10 !px-4 !py-2 text-sm"><Icon name="chart" className="h-4 w-4" /><T en="Monthly report" ar="التقرير الشهري" /></Link>
        </div>
        <p className="mt-1 text-[var(--ink)]/65"><T en="Every booking from the website and WhatsApp assistant appears here automatically." ar="كل حجز من الموقع ومساعد واتساب يظهر هنا تلقائياً." /></p>

        {alert && (
          <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-emerald-900">
            <p className="font-semibold">
              <T en="New booking: " ar="حجز جديد: " />{alert.name} · {treatmentById(alert.service)?.name[lang]} · {alert.day} {alert.time}
            </p>
            <button type="button" onClick={() => setAlert(null)} className="text-sm font-bold underline"><T en="Dismiss" ar="إغلاق" /></button>
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.en} className="am-lift relative overflow-hidden rounded-2xl border border-[var(--line)] bg-gradient-to-br from-white to-[var(--mint)]/60 p-4 shadow-[0_16px_34px_-26px_rgba(10,110,107,.6)] sm:p-5">
              <span className="am-grad grid h-10 w-10 place-items-center rounded-xl text-white shadow-[0_10px_20px_-10px_rgba(15,143,139,.8)]"><Icon name={s.icon} /></span>
              <p className="mt-3 text-3xl font-extrabold">{s.v}</p>
              <p className="text-xs text-[var(--ink)]/60 sm:text-sm"><T en={s.en} ar={s.ar} /></p>
            </div>
          ))}
        </div>

        {(reminders.length > 0 || reviews.length > 0) && (
          <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-5">
            <h2 className="text-lg font-bold"><T en="To do today" ar="مهام اليوم" /></h2>
            <p className="text-sm text-[var(--ink)]/65"><T en="One tap opens WhatsApp with the message ready. Press send, and it is marked as done." ar="بنقرة واحدة يفتح واتساب والرسالة جاهزة. اضغط إرسال وسيتم تسجيلها." /></p>
            <ul className="mt-3 space-y-2">
              {reminders.map((b) => (
                <li key={`r${b.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3">
                  <span className="text-sm"><b>{b.name}</b> · <T en="reminder for" ar="تذكير بموعد" /> {b.day} {fmtTime(b.time, lang)}</span>
                  <a href={wa(b.phone, reminderText(b))} target="_blank" rel="noreferrer" onClick={() => markSent(b.id, "reminded")} className="am-btn am-btn-ghost !min-h-10 !px-4 !py-2 text-sm"><Icon name="whatsapp" className="h-4 w-4" /><T en="Send reminder" ar="أرسل التذكير" /></a>
                </li>
              ))}
              {reviews.map((b) => (
                <li key={`v${b.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3">
                  <span className="text-sm"><b>{b.name}</b> · <T en="ask for a Google review" ar="طلب تقييم على جوجل" /></span>
                  <a href={wa(b.phone, reviewText(b))} target="_blank" rel="noreferrer" onClick={() => markSent(b.id, "review")} className="am-btn am-btn-ghost !min-h-10 !px-4 !py-2 text-sm"><Icon name="star" className="h-4 w-4" /><T en="Ask for review" ar="اطلب تقييماً" /></a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {realDb && <Callbacks />}

        <div className="mt-6 overflow-hidden rounded-3xl border border-[var(--line)] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
            <h2 className="text-lg font-bold"><T en="Appointments" ar="المواعيد" /></h2>
            {!realDb && stored.length > 0 && (
              <button type="button" onClick={clearBookings} className="text-sm font-semibold text-red-600 hover:underline"><T en="Clear my test bookings" ar="مسح حجوزاتي التجريبية" /></button>
            )}
          </div>
          {rows.length === 0 ? (
            <p className="px-5 py-10 text-center text-[var(--ink)]/55"><T en="Loading…" ar="جارٍ التحميل…" /></p>
          ) : (
            <ul className="divide-y divide-[var(--line)]">
              {rows.map((r) => (
                <li key={r.key} className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-[150px_1fr_auto] sm:items-center">
                  <div>
                    <p className="font-bold">{fmtTime(r.time, lang)}</p>
                    <p className="text-sm text-[var(--ink)]/60">{fmtDay(parseDay(r.day), lang)}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-semibold">
                      {r.name}
                      {r.sample ? (
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-bold text-gray-500"><T en="SAMPLE" ar="نموذج" /></span>
                      ) : mode === "clinic" ? null : (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700"><T en="YOUR TEST" ar="تجربتك" /></span>
                      )}
                    </p>
                    <p className="text-sm text-[var(--ink)]/65">
                      {treatmentById(r.service)?.name[lang]} · {srcLabel(r.source)}
                      {r.ref && <span dir="ltr" className="ms-2 font-mono text-xs">{r.ref}</span>}
                    </p>
                  </div>
                  {!r.sample && (
                    <div className="flex flex-wrap items-center gap-2">
                    {r.id && realDb && (
                      <select
                        aria-label="Status"
                        value={r.status ?? "new"}
                        onChange={(e) => setStatus(r.id!, e.target.value as Status)}
                        className="min-h-10 rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-sm font-semibold"
                      >
                        <option value="new">{lang === "ar" ? "جديد" : "New"}</option>
                        <option value="confirmed">{lang === "ar" ? "مؤكد" : "Confirmed"}</option>
                        <option value="done">{lang === "ar" ? "تم" : "Done"}</option>
                        <option value="noshow">{lang === "ar" ? "لم يحضر" : "No-show"}</option>
                        <option value="cancelled">{lang === "ar" ? "ملغى" : "Cancelled"}</option>
                      </select>
                    )}
                    <a
                      href={`https://wa.me/${r.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${r.name}, this is ${CLINIC.name} confirming your appointment on ${r.day} at ${r.time}.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="am-btn am-btn-ghost !min-h-10 !px-4 !py-2 text-sm"
                    >
                      <Icon name="whatsapp" className="h-4 w-4" /><T en="Message" ar="راسل" />
                    </a>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {mode === "clinic" && (
          <p className="mt-4 text-center text-sm"><button type="button" onClick={logout} className="font-semibold text-[var(--ink)]/60 underline"><T en="Log out" ar="تسجيل الخروج" /></button></p>
        )}
        <p className="mt-6 text-center text-xs text-[var(--ink)]/50">
          <T en={mode === "clinic" ? `Live bookings. This page refreshes by itself. Clinic phone: ${CLINIC.phone}.` : mode === "demo" ? `Demo. Bookings you make here are saved on the server for your browser only, and nobody else sees them. Clinic phone: ${CLINIC.phone}.` : `Demo only. Sample rows are made up; your own test bookings are stored in this browser. Clinic phone: ${CLINIC.phone}.`} ar={mode === "clinic" ? `حجوزات مباشرة. تتحدث الصفحة تلقائياً. هاتف العيادة: ${CLINIC.phone}.` : mode === "demo" ? `عرض تجريبي. الحجوزات التي تجريها هنا تُحفظ على الخادم لمتصفحك فقط ولا يراها غيرك. هاتف العيادة: ${CLINIC.phone}.` : `عرض تجريبي فقط. الصفوف النموذجية وهمية، وحجوزاتك التجريبية محفوظة في هذا المتصفح. هاتف العيادة: ${CLINIC.phone}.`} />
        </p>
      </div>
    </div>
  );
}

type CallbackRow = { id: number; name: string; phone: string; service: string; note: string; createdAt: number };

// "Call me back" requests sent from the chat assistant.
function Callbacks() {
  const lang = useLang();
  const [list, setList] = useState<CallbackRow[]>([]);
  useEffect(() => {
    const load = () =>
      fetch("/api/amana/leads", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { leads?: CallbackRow[] } | null) => d?.leads && setList(d.leads))
        .catch(() => {});
    void load();
    const id = window.setInterval(load, 15_000);
    return () => window.clearInterval(id);
  }, []);
  if (!list.length) return null;
  return (
    <div className="mt-6 rounded-3xl border border-[var(--line)] bg-white">
      <h2 className="border-b border-[var(--line)] px-5 py-4 text-lg font-bold"><T en="Call-back requests" ar="طلبات الاتصال" /></h2>
      <ul className="divide-y divide-[var(--line)]">
        {list.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
            <span className="min-w-0 text-sm [overflow-wrap:anywhere]">
              <b>{l.name}</b> · <span dir="ltr">{l.phone}</span>
              {l.service && ` · ${treatmentById(l.service)?.name[lang] ?? l.service}`}
              {l.note && <span className="block text-[var(--ink)]/60">{l.note}</span>}
            </span>
            <a href={`https://wa.me/${l.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="am-btn am-btn-ghost !min-h-10 !px-4 !py-2 text-sm"><Icon name="whatsapp" className="h-4 w-4" /><T en="Message" ar="راسل" /></a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LoginGate() {
  const lang = useLang();
  const [pw, setPw] = useState("");
  const [bad, setBad] = useState(false);
  const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setBad(!(await login(pw)));
    setBusy(false);
  }
  return (
    <div className="bg-[var(--bg)]">
      <form onSubmit={go} className="mx-auto max-w-sm px-4 py-16">
        <h1 className="text-2xl font-extrabold"><T en="Clinic login" ar="دخول العيادة" /></h1>
        <p className="mt-1 text-sm text-[var(--ink)]/65"><T en="Enter the clinic password to see bookings." ar="أدخل كلمة مرور العيادة لعرض الحجوزات." /></p>
        <input type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} dir="ltr" className="mt-5 min-h-12 w-full rounded-xl border border-[var(--line)] bg-white px-4" aria-label={lang === "ar" ? "كلمة المرور" : "Password"} />
        {bad && <p className="mt-2 text-sm font-semibold text-red-600"><T en="Wrong password, or too many tries. Wait a few minutes." ar="كلمة المرور خاطئة أو محاولات كثيرة. انتظر دقائق." /></p>}
        <button type="submit" disabled={busy || !pw} className="am-btn am-btn-primary mt-4 w-full"><T en="Log in" ar="دخول" /></button>
      </form>
    </div>
  );
}
