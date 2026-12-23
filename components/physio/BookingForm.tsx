"use client";

import { useEffect, useMemo, useState } from "react";
import { addBooking, makeRef, takenSet, useBookings, type Booking } from "@/lib/physio/bookings";
import { useNow } from "@/lib/physio/clock";
import {
  CLINIC,
  TREATMENTS,
  fmtDayLong,
  fmtTime,
  isoDay,
  nextOpenDays,
  parseDay,
  slotsFor,
  treatmentById,
  waLink,
} from "@/lib/physio/content";
import { T, useLang, useT } from "./PhysioLang";
import { Icon } from "./Icon";

const field =
  "w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-base text-[var(--ink)] outline-none transition placeholder:text-[var(--ink)]/40 focus:border-[var(--brand)] focus:ring-4 focus:ring-[var(--brand)]/15 aria-[invalid=true]:border-red-400";

// Booking as a short step-by-step flow: one small choice per screen, so it fits a phone without scrolling.
export function BookingSection() {
  const lang = useLang();
  const t = useT();
  const now = useNow();
  const stored = useBookings();
  const [step, setStep] = useState(0); // 0 treatment, 1 day, 2 time, 3 details, 4 done
  const [service, setService] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [done, setDone] = useState<Booking | null>(null);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("service");
    if (id && treatmentById(id)) {
      setService(id);
      setStep(1);
    }
  }, []);

  const days = useMemo(() => (now ? nextOpenDays(now, 8) : []), [now]);
  const taken = useMemo(() => takenSet(stored), [stored]);
  const slots = useMemo(() => (now && day ? slotsFor(parseDay(day), now, taken) : []), [now, day, taken]);
  const svc = treatmentById(service);

  const titles = [
    t("What do you need?", "ما الذي تحتاجه؟"),
    t("Pick a day", "اختر اليوم"),
    t("Pick a time", "اختر الوقت"),
    t("Your details", "بياناتك"),
  ];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: { name?: string; phone?: string } = {};
    if (name.trim().length < 2) er.name = t("Please enter your name", "أدخل اسمك من فضلك");
    if (!/^\+?\d{7,15}$/.test(phone.replace(/[\s\-()]/g, ""))) er.phone = t("Enter a valid number with country code", "أدخل رقماً صحيحاً مع رمز الدولة");
    setErrors(er);
    if (er.name || er.phone) return;
    const b: Booking = {
      id: `${Date.now()}`,
      ref: makeRef(),
      service,
      day,
      time,
      name: name.trim(),
      phone: phone.replace(/[\s\-()]/g, ""),
      ...(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? { email: email.trim() } : {}),
      createdAt: Date.now(),
      lang,
      source: "website",
    };
    addBooking(b);
    setDone(b);
    setStep(4);
  }

  function reset() {
    setDone(null);
    setStep(0);
    setService("");
    setDay("");
    setTime("");
    setName("");
    setPhone("");
    setEmail("");
    setErrors({});
  }

  const chip = (icon: "scan" | "calendar" | "clock", text: string) => (
    <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full bg-[var(--tint)] px-3 py-1 text-xs font-semibold text-[var(--brand-d)]">
      <Icon name={icon} className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{text}</span>
    </span>
  );

  return (
    <section className="px-3 pb-6 pt-3 sm:px-6 sm:pb-24 sm:pt-2">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <aside className="ph-grad relative hidden overflow-hidden rounded-[2rem] p-8 text-white lg:block">
          <div className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
          <h2 className="relative text-2xl font-bold"><T en="What happens next" ar="ماذا يحدث بعد ذلك" /></h2>
          <ol className="relative mt-6 space-y-5">
            {[
              [t("Instant confirmation", "تأكيد فوري"), t("Your slot is held the moment you book.", "يُحجز موعدك فور إتمام الحجز."), "check"],
              [t("WhatsApp reminder", "تذكير على واتساب"), t("A message 24 hours before your visit.", "رسالة قبل موعدك بـ 24 ساعة."), "bell"],
              [t("Easy to change", "سهل التعديل"), t("Reply to the reminder to confirm or reschedule.", "رد على التذكير للتأكيد أو تغيير الموعد."), "calendar"],
            ].map(([h, p, ic]) => (
              <li key={h} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/15"><Icon name={ic as "check"} /></span>
                <span><span className="block font-semibold">{h}</span><span className="text-sm text-white/80">{p}</span></span>
              </li>
            ))}
          </ol>
          <a href={`tel:${CLINIC.tel}`} dir="ltr" className="relative mt-8 inline-flex items-center gap-2 font-semibold hover:underline"><Icon name="phone" className="h-4 w-4" />{CLINIC.phone}</a>
          <p className="relative mt-6 text-xs text-white/65"><T en={CLINIC.demo ? "Demo: bookings stay in your own browser and are not sent to the clinic." : "Your request goes straight to the clinic team."} ar={CLINIC.demo ? "نسخة تجريبية: تبقى الحجوزات في متصفحك ولا تُرسل إلى العيادة." : "طلبك يصل مباشرة إلى فريق العيادة."} /></p>
        </aside>

        {/* Fits the phone screen: header (64px) + margins are subtracted from the dynamic viewport height */}
        <div className="flex h-[calc(100dvh-4rem-1.25rem)] min-h-[460px] flex-col overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-white shadow-[0_30px_80px_-40px_rgba(11,42,53,0.35)] sm:h-[600px] sm:min-h-0">
          {step < 4 ? (
            <>
              <div className="shrink-0 px-4 pb-3 pt-4 sm:px-7 sm:pt-6 [@media(max-height:650px)]:pb-2 [@media(max-height:650px)]:pt-3">
                <div className="flex items-center gap-3">
                  {step > 0 ? (
                    <button type="button" onClick={() => setStep(step - 1)} aria-label={t("Back", "رجوع")} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--line)] transition hover:bg-[var(--tint)]">
                      <Icon name="arrow" className="h-5 w-5 -scale-x-100 rtl:scale-x-100" />
                    </button>
                  ) : (
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--tint)] text-[var(--brand-d)]"><Icon name="calendar" className="h-5 w-5" /></span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[var(--ink)]/55"><T en={`Step ${step + 1} of 4`} ar={`الخطوة ${step + 1} من 4`} /></p>
                    <h2 className="truncate text-xl font-extrabold leading-tight">{titles[step]}</h2>
                  </div>
                </div>
                <div className="mt-3 flex gap-1.5 [@media(max-height:650px)]:mt-2" aria-hidden>
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-[var(--brand)]" : "bg-[var(--line)]"}`} />
                  ))}
                </div>
                {step > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 [@media(max-height:650px)]:mt-2">
                    {svc && chip("scan", svc.name[lang])}
                    {step > 1 && day && chip("calendar", fmtDayLong(parseDay(day), lang))}
                    {step > 2 && time && chip("clock", fmtTime(time, lang))}
                  </div>
                )}
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 sm:px-7">
                {step === 0 && (
                  <div className="grid grid-cols-2 gap-2.5 [@media(max-height:650px)]:gap-2" role="radiogroup" aria-label={titles[0]}>
                    {TREATMENTS.map((x) => (
                      <button
                        key={x.id}
                        type="button"
                        role="radio"
                        aria-checked={service === x.id}
                        onClick={() => {
                          setService(x.id);
                          setStep(1);
                        }}
                        className={`flex min-h-[64px] [@media(max-height:650px)]:min-h-[52px] flex-col items-start justify-center gap-1.5 [@media(max-height:650px)]:gap-1 rounded-2xl border-[1.5px] p-3 [@media(max-height:650px)]:p-2 text-start transition active:scale-[.98] sm:p-4 ${service === x.id ? "border-[var(--brand)] bg-[var(--tint)]" : "border-[var(--line)] bg-white hover:border-[var(--brand)]"}`}
                      >
                        <span className="text-[var(--brand-d)]"><Icon name={x.icon} className="h-6 w-6" /></span>
                        <span className="text-[13.5px] font-bold leading-tight sm:text-sm">{x.name[lang]}</span>
                      </button>
                    ))}
                  </div>
                )}

                {step === 1 &&
                  (days.length === 0 ? (
                    <div className="h-40 animate-pulse rounded-2xl bg-[var(--bg)]" />
                  ) : (
                    <div className="grid grid-cols-4 gap-2.5" role="radiogroup" aria-label={titles[1]}>
                      {days.map((d) => {
                        const iso = isoDay(d);
                        const loc = lang === "ar" ? "ar-OM-u-ca-gregory-nu-latn" : "en-GB";
                        return (
                          <button
                            key={iso}
                            type="button"
                            role="radio"
                            aria-checked={iso === day}
                            onClick={() => {
                              setDay(iso);
                              setTime("");
                              setStep(2);
                            }}
                            className={`ph-day !min-w-0 ${iso === day ? "ph-day-on" : ""}`}
                          >
                            <span className="text-[11px] font-semibold uppercase opacity-70">{new Intl.DateTimeFormat(loc, { weekday: "short" }).format(d)}</span>
                            <span className="text-2xl font-bold leading-none">{d.getDate()}</span>
                            <span className="text-[11px] opacity-70">{new Intl.DateTimeFormat(loc, { month: "short" }).format(d)}</span>
                          </button>
                        );
                      })}
                    </div>
                  ))}

                {step === 2 &&
                  (slots.length === 0 ? (
                    <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
                      <T en="This day is fully booked." ar="هذا اليوم محجوز بالكامل." />
                      <button type="button" onClick={() => setStep(1)} className="mt-2 block font-bold underline"><T en="Choose another day" ar="اختر يوماً آخر" /></button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label={titles[2]}>
                      {slots.map((s) => (
                        <button
                          key={s}
                          type="button"
                          role="radio"
                          aria-checked={time === s}
                          onClick={() => {
                            setTime(s);
                            setStep(3);
                          }}
                          className={`ph-slot !py-2.5 ${time === s ? "ph-slot-on" : ""}`}
                        >
                          {fmtTime(s, lang)}
                        </button>
                      ))}
                    </div>
                  ))}

                {step === 3 && (
                  <form onSubmit={submit} noValidate className="flex min-h-full flex-col gap-4 [@media(max-height:650px)]:gap-2.5">
                    <div>
                      <label htmlFor="ph-name" className="ph-label"><T en="Your name" ar="اسمك" /></label>
                      <input id="ph-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-invalid={!!errors.name} placeholder={t("Full name", "الاسم الكامل")} className={field} />
                      {errors.name && <p className="ph-err">{errors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor="ph-phone" className="ph-label"><T en="WhatsApp number" ar="رقم واتساب" /></label>
                      <input id="ph-phone" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" dir="ltr" autoComplete="tel" inputMode="tel" aria-invalid={!!errors.phone} placeholder={CLINIC.phoneHint} className={`${field} text-start`} />
                      {errors.phone && <p className="ph-err">{errors.phone}</p>}
                      <p className="mt-1.5 text-xs text-[var(--ink)]/55 [@media(max-height:650px)]:hidden"><T en="We send your reminder here." ar="سنرسل التذكير على هذا الرقم." /></p>
                    </div>
                    <div>
                      <label htmlFor="ph-email" className="ph-label"><T en="Email (optional)" ar="البريد الإلكتروني (اختياري)" /></label>
                      <input id="ph-email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" dir="ltr" autoComplete="email" inputMode="email" placeholder="name@example.com" className={`${field} text-start`} />
                    </div>
                    <button type="submit" className="ph-btn ph-btn-primary mt-auto w-full text-base">
                      <Icon name="check" className="h-5 w-5" /><T en="Confirm appointment" ar="تأكيد الموعد" />
                    </button>
                  </form>
                )}
              </div>
            </>
          ) : (
            done && (
              <div className="ph-pop flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-6 [@media(max-height:650px)]:py-3 text-center sm:px-8">
                <span className="mx-auto grid h-14 w-14 [@media(max-height:650px)]:h-10 [@media(max-height:650px)]:w-10 shrink-0 place-items-center rounded-full bg-[var(--tint)] text-[var(--brand-d)]"><Icon name="check" className="h-7 w-7" /></span>
                <h2 className="mt-3 [@media(max-height:650px)]:mt-1 text-2xl font-extrabold"><T en="You're booked!" ar="تم الحجز!" /></h2>
                <p className="text-sm text-[var(--ink)]/65"><T en="Reference" ar="رقم الحجز" /> <b dir="ltr" className="text-[var(--ink)]">{done.ref}</b></p>
                <div className="mt-4 [@media(max-height:650px)]:mt-2 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 [@media(max-height:650px)]:p-3 text-start text-sm">
                  <p className="font-bold">{treatmentById(done.service)?.name[lang]}</p>
                  <p className="mt-1.5 flex items-center gap-2 text-[var(--ink)]/75"><Icon name="calendar" className="h-4 w-4 shrink-0" />{fmtDayLong(parseDay(done.day), lang)}</p>
                  <p className="mt-1 flex items-center gap-2 text-[var(--ink)]/75"><Icon name="clock" className="h-4 w-4 shrink-0" />{fmtTime(done.time, lang)}</p>
                  <p className="mt-1 flex items-center gap-2 text-[var(--ink)]/75"><Icon name="user" className="h-4 w-4 shrink-0" />{done.name}</p>
                </div>
                <p className="mt-3 [@media(max-height:650px)]:hidden flex items-center justify-center gap-2 text-xs text-[var(--ink)]/60"><Icon name="bell" className="h-4 w-4" /><T en="A WhatsApp reminder is sent 24 hours before." ar="يصلك تذكير واتساب قبل الموعد بـ 24 ساعة." /></p>
                <div className="mt-auto flex flex-col gap-2.5 pt-4 [@media(max-height:650px)]:pt-2">
                  <a
                    href={waLink(`Hello ${CLINIC.name}, I booked: ${treatmentById(done.service)?.name.en} on ${done.day} at ${done.time}. Name: ${done.name}. Ref: ${done.ref}`)}
                    target="_blank"
                    rel="noreferrer"
                    className="ph-btn ph-btn-wa w-full"
                  >
                    <Icon name="whatsapp" className="h-5 w-5" /><T en="Send to clinic on WhatsApp" ar="أرسل للعيادة عبر واتساب" />
                  </a>
                  <button type="button" onClick={reset} className="ph-btn ph-btn-ghost w-full"><T en="Book another" ar="احجز موعداً آخر" /></button>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
