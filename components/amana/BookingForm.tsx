"use client";

import { useEffect, useMemo, useState } from "react";
import { addBooking, makeRef, takenSet, useBookings, type Booking } from "@/lib/amana/bookings";
import { useNow } from "@/lib/amana/clock";
import {
  CLINIC,
  HOURS,
  TREATMENTS,
  fmtDayLong,
  fmtTime,
  isoDay,
  nextOpenDays,
  parseDay,
  slotsFor,
  treatmentById,
  waLink,
} from "@/lib/amana/content";
import { T, useLang, useT } from "./AmanaLang";
import { Icon } from "./Icon";

const field =
  "w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-base text-[var(--ink)] outline-none transition placeholder:text-[var(--ink)]/40 focus:border-[var(--teal)] focus:ring-4 focus:ring-[var(--teal)]/15 aria-[invalid=true]:border-red-400";

export function BookingSection() {
  const lang = useLang();
  const t = useT();
  const now = useNow();
  const stored = useBookings();
  const [service, setService] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<Booking | null>(null);

  useEffect(() => {
    const onPick = (e: Event) => {
      const id = (e as CustomEvent<{ id: string }>).detail?.id;
      if (id && treatmentById(id)) setService(id);
    };
    window.addEventListener("amana:select-service", onPick);
    return () => window.removeEventListener("amana:select-service", onPick);
  }, []);

  const days = useMemo(() => (now ? nextOpenDays(now, 10) : []), [now]);
  const taken = useMemo(() => takenSet(stored), [stored]);
  const slots = useMemo(() => (now && day ? slotsFor(parseDay(day), now, taken) : []), [now, day, taken]);
  const activeDay = day && days.some((d) => isoDay(d) === day) ? day : "";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!service) er.service = t("Please choose a treatment", "اختر العلاج من فضلك");
    if (!activeDay) er.day = t("Please choose a day", "اختر اليوم من فضلك");
    else if (!time || !slots.includes(time)) er.time = t("Please choose a time", "اختر الوقت من فضلك");
    if (name.trim().length < 2) er.name = t("Please enter your name", "أدخل اسمك من فضلك");
    if (!/^\+?\d{7,15}$/.test(phone.replace(/[\s\-()]/g, ""))) er.phone = t("Enter a valid phone number with country code", "أدخل رقم هاتف صحيح مع رمز الدولة");
    setErrors(er);
    if (Object.keys(er).length) return;
    const b: Booking = {
      id: `${Date.now()}`,
      ref: makeRef(),
      service,
      day: activeDay,
      time,
      name: name.trim(),
      phone: phone.replace(/[\s\-()]/g, ""),
      note: note.trim() || undefined,
      createdAt: Date.now(),
      lang,
      source: "website",
    };
    addBooking(b);
    setDone(b);
  }

  function reset() {
    setDone(null);
    setService("");
    setDay("");
    setTime("");
    setName("");
    setPhone("");
    setNote("");
    setErrors({});
  }

  const svc = treatmentById(service);

  return (
    <section id="book" className="scroll-mt-24 px-5 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="am-eyebrow"><T en="Book online" ar="احجز عبر الإنترنت" /></p>
          <h2 className="am-h2"><T en="Choose a time that suits you" ar="اختر الوقت المناسب لك" /></h2>
          <p className="mt-3 text-[var(--ink)]/70">
            <T en="Pick a treatment, a day and a time. You'll get a confirmation and a reminder on WhatsApp." ar="اختر العلاج واليوم والوقت. ستصلك رسالة تأكيد وتذكير على واتساب." />
          </p>
        </div>

        <div className="mt-10 grid overflow-hidden rounded-[2rem] border border-[var(--line)] bg-white shadow-[0_30px_80px_-40px_rgba(11,42,53,0.35)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <aside className="am-grad relative overflow-hidden p-7 text-white sm:p-9">
            <div className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-20 -start-10 h-56 w-56 rounded-full bg-white/10" />
            <div className="relative">
              <h3 className="text-2xl font-bold"><T en="What happens next" ar="ماذا يحدث بعد ذلك" /></h3>
              <ol className="mt-6 space-y-5">
                {[
                  [t("Instant confirmation", "تأكيد فوري"), t("Your slot is held the moment you book.", "يُحجز موعدك فور إتمام الحجز."), "check"],
                  [t("WhatsApp reminder", "تذكير على واتساب"), t("A message 24 hours before your visit.", "رسالة قبل موعدك بـ 24 ساعة."), "bell"],
                  [t("Easy to change", "سهل التعديل"), t("Reply to the reminder to confirm or reschedule.", "رد على التذكير للتأكيد أو تغيير الموعد."), "calendar"],
                ].map(([h, p, ic]) => (
                  <li key={h} className="flex gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/15"><Icon name={ic as "check"} /></span>
                    <span>
                      <span className="block font-semibold">{h}</span>
                      <span className="text-sm text-white/80">{p}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-8 rounded-2xl bg-white/10 p-4 text-sm leading-relaxed text-white/90">
                <p className="font-semibold"><T en="Prefer to talk?" ar="تفضل التحدث؟" /></p>
                <a href={`tel:${CLINIC.tel}`} dir="ltr" className="mt-1 inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline">
                  <Icon name="phone" className="h-4 w-4" />{CLINIC.phone}
                </a>
              </div>
              <p className="mt-6 text-xs text-white/65">
                <T en="Demo: bookings stay in your own browser and are not sent to the clinic." ar="نسخة تجريبية: تبقى الحجوزات في متصفحك ولا تُرسل إلى العيادة." />
              </p>
            </div>
          </aside>

          <div className="p-6 sm:p-9">
            {done ? (
              <div className="am-pop mx-auto max-w-md text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[var(--mint)] text-[var(--teal-d)]"><Icon name="check" className="h-8 w-8" /></span>
                <h3 className="mt-4 text-2xl font-bold"><T en="You're booked!" ar="تم الحجز!" /></h3>
                <p className="mt-1 text-sm text-[var(--ink)]/65"><T en="Reference" ar="رقم الحجز" /> <span dir="ltr" className="font-bold text-[var(--ink)]">{done.ref}</span></p>
                <div className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5 text-start">
                  <p className="font-bold">{treatmentById(done.service)?.name[lang]}</p>
                  <p className="mt-2 flex items-center gap-2 text-[var(--ink)]/75"><Icon name="calendar" className="h-4 w-4 shrink-0" />{fmtDayLong(parseDay(done.day), lang)}</p>
                  <p className="mt-1 flex items-center gap-2 text-[var(--ink)]/75"><Icon name="clock" className="h-4 w-4 shrink-0" />{fmtTime(done.time, lang)}</p>
                  <p className="mt-1 flex items-center gap-2 text-[var(--ink)]/75"><Icon name="user" className="h-4 w-4 shrink-0" />{done.name}</p>
                </div>
                <div className="mt-5 rounded-2xl bg-[#efeae2] p-4 text-start">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-black/45"><T en="Reminder you'll receive" ar="التذكير الذي ستستلمه" /></p>
                  <div className="rounded-2xl rounded-es-md bg-white p-3 text-sm leading-relaxed text-[#111b21] shadow-sm" dir="auto">
                    {lang === "ar"
                      ? `مرحباً ${done.name} 👋 تذكير بموعدك في عيادة أمانة غداً الساعة ${fmtTime(done.time, "ar")}. رد بـ 1 للتأكيد أو 2 لتغيير الموعد.`
                      : `Hi ${done.name} 👋 a reminder of your appointment at Amana Dental tomorrow at ${fmtTime(done.time, "en")}. Reply 1 to confirm or 2 to reschedule.`}
                  </div>
                </div>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <a
                    href={waLink(`Hello Amana Dental, I booked: ${treatmentById(done.service)?.name.en} on ${done.day} at ${done.time}. Name: ${done.name}. Ref: ${done.ref}`)}
                    target="_blank"
                    rel="noreferrer"
                    className="am-btn am-btn-wa"
                  >
                    <Icon name="whatsapp" className="h-5 w-5" /><T en="Send to clinic on WhatsApp" ar="أرسل للعيادة عبر واتساب" />
                  </a>
                  <button type="button" onClick={reset} className="am-btn am-btn-ghost"><T en="Book another" ar="احجز موعداً آخر" /></button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-6">
                <div>
                  <label htmlFor="am-service" className="am-label"><T en="1. Treatment" ar="١. العلاج" /></label>
                  <select id="am-service" value={service} onChange={(e) => setService(e.target.value)} aria-invalid={!!errors.service} className={field}>
                    <option value="">{t("Select a treatment", "اختر العلاج")}</option>
                    {TREATMENTS.map((x) => (
                      <option key={x.id} value={x.id}>{x.name[lang]}</option>
                    ))}
                  </select>
                  {svc && <p className="mt-1.5 text-sm text-[var(--ink)]/60">{svc.desc[lang]}</p>}
                  {errors.service && <p className="am-err">{errors.service}</p>}
                </div>

                <div>
                  <span className="am-label"><T en="2. Day" ar="٢. اليوم" /></span>
                  {days.length === 0 ? (
                    <div className="h-[84px] animate-pulse rounded-xl bg-[var(--bg)]" />
                  ) : (
                    <div className="am-scroll -mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-2" role="radiogroup" aria-label={t("Day", "اليوم")}>
                      {days.map((d) => {
                        const iso = isoDay(d);
                        const on = iso === activeDay;
                        return (
                          <button
                            key={iso}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => {
                              setDay(iso);
                              setTime("");
                            }}
                            className={`am-day snap-start ${on ? "am-day-on" : ""}`}
                          >
                            <span className="text-xs font-semibold uppercase opacity-70">{new Intl.DateTimeFormat(lang === "ar" ? "ar-OM-u-ca-gregory-nu-latn" : "en-GB", { weekday: "short" }).format(d)}</span>
                            <span className="text-2xl font-bold leading-none">{d.getDate()}</span>
                            <span className="text-xs opacity-70">{new Intl.DateTimeFormat(lang === "ar" ? "ar-OM-u-ca-gregory-nu-latn" : "en-GB", { month: "short" }).format(d)}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {errors.day && <p className="am-err">{errors.day}</p>}
                </div>

                <div>
                  <span className="am-label"><T en="3. Time" ar="٣. الوقت" /></span>
                  {!activeDay ? (
                    <p className="rounded-xl border border-dashed border-[var(--line)] px-4 py-3 text-sm text-[var(--ink)]/55"><T en="Choose a day to see available times." ar="اختر يوماً لعرض الأوقات المتاحة." /></p>
                  ) : slots.length === 0 ? (
                    <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800"><T en="This day is fully booked. Please choose another day." ar="هذا اليوم محجوز بالكامل. اختر يوماً آخر." /></p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label={t("Time", "الوقت")}>
                      {slots.map((s) => (
                        <button key={s} type="button" role="radio" aria-checked={time === s} onClick={() => setTime(s)} className={`am-slot ${time === s ? "am-slot-on" : ""}`}>
                          {fmtTime(s, lang)}
                        </button>
                      ))}
                    </div>
                  )}
                  {errors.time && <p className="am-err">{errors.time}</p>}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="am-name" className="am-label"><T en="4. Your name" ar="٤. اسمك" /></label>
                    <input id="am-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-invalid={!!errors.name} placeholder={t("Full name", "الاسم الكامل")} className={field} />
                    {errors.name && <p className="am-err">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="am-phone" className="am-label"><T en="5. WhatsApp number" ar="٥. رقم واتساب" /></label>
                    <input id="am-phone" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" dir="ltr" autoComplete="tel" inputMode="tel" aria-invalid={!!errors.phone} placeholder="+968 9X XXX XXX" className={`${field} text-start`} />
                    {errors.phone && <p className="am-err">{errors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="am-note" className="am-label"><T en="Anything we should know? (optional)" ar="هل من ملاحظات؟ (اختياري)" /></label>
                  <textarea id="am-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={300} className={field} placeholder={t("For example: tooth pain on the left side", "مثال: ألم في الجهة اليسرى")} />
                </div>

                <button type="submit" className="am-btn am-btn-primary w-full text-base">
                  <Icon name="calendar" className="h-5 w-5" /><T en="Confirm appointment" ar="تأكيد الموعد" />
                </button>
                {HOURS[5].length === 0 && (
                  <p className="text-center text-xs text-[var(--ink)]/50"><T en="Sample hours: Saturday to Thursday. Closed on Fridays." ar="مواعيد نموذجية: من السبت إلى الخميس. مغلق يوم الجمعة." /></p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
