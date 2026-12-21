"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BASE, CLINIC, HOURS, cityShort, money, TREATMENTS, WEEK_ORDER, fmtWeekday, hoursText, statusNow, waLink } from "@/lib/amana/content";
import { openChat, useNow } from "@/lib/amana/clock";
import { LangToggle, T, useLang } from "./AmanaLang";
import { ChatAssistant } from "./ChatAssistant";
import { Icon, Logo, type AmIcon } from "./Icon";
import { CountUp } from "./CountUp";
import { Hero3D } from "./Hero3D";
import { Reveal } from "./Reveal";
import { Tilt } from "./Tilt";

const NAV = [
  { href: BASE, en: "Home", ar: "الرئيسية", exact: true },
  { href: `${BASE}/treatments`, en: "Treatments", ar: "العلاجات" },
  { href: `${BASE}/assistant`, en: "AI assistant", ar: "المساعد الذكي" },
  { href: `${BASE}/contact`, en: "Visit us", ar: "زورنا" },
  { href: `${BASE}/dashboard`, en: "Clinic dashboard", ar: "لوحة العيادة" },
];

const BOOK = `${BASE}/book`;

export function DemoBanner() {
  const onBook = (usePathname() ?? "").endsWith("/book");
  if (!CLINIC.demo) return null;
  return (
    <div className={`bg-[var(--navy)] ${onBook ? "hidden sm:block" : ""} px-4 py-2 text-center text-xs font-medium leading-snug text-white/90 sm:text-sm`}>
      <T
        en={`Demo prepared for ${CLINIC.name} by Akshad (Onwebsite). Prices, hours and treatments are samples until you confirm them.`}
        ar={`نسخة تجريبية أعدها أكشاد (Onwebsite) لـ${CLINIC.nameAr}. الأسعار والمواعيد والعلاجات نموذجية حتى تؤكدوها.`}
      />
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname() ?? "";
  const active = (n: (typeof NAV)[number]) => (n.exact ? path === n.href : path.startsWith(n.href));
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-3 min-[360px]:gap-3 min-[360px]:px-4 sm:h-[72px] sm:px-6">
        <Link href={BASE} className="flex min-w-0 items-center gap-2">
          <Logo className="h-8 w-8 shrink-0 min-[360px]:h-9 min-[360px]:w-9" />
          <span className="leading-tight">
            <span className="block whitespace-nowrap text-base font-extrabold tracking-tight min-[360px]:text-lg">{CLINIC.name.split(" ")[0]}{CLINIC.name.includes(" ") && <span className="text-[var(--teal)]"> {CLINIC.name.split(" ").slice(1).join(" ")}</span>}</span>
            <span className="hidden text-[11px] font-medium text-[var(--ink)]/55 min-[380px]:block"><T en={CLINIC.city.en} ar={CLINIC.city.ar} /></span>
          </span>
        </Link>
        <nav className="ms-8 hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n) ? "page" : undefined} className={`rounded-full px-3.5 py-2 text-sm font-semibold transition hover:bg-[var(--mint)] hover:text-[var(--teal-d)] ${active(n) ? "bg-[var(--mint)] text-[var(--teal-d)]" : "text-[var(--ink)]/75"}`}>
              <T en={n.en} ar={n.ar} />
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex shrink-0 items-center gap-1.5 min-[360px]:gap-2">
          <LangToggle />
          <Link href={BOOK} className="am-btn am-btn-primary hidden !min-h-10 !px-5 !py-2 text-sm sm:inline-flex"><T en="Book now" ar="احجز الآن" /></Link>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu" className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] lg:hidden">
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-[var(--line)] bg-white px-4 pb-4 pt-2 lg:hidden" aria-label="Mobile">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={`block rounded-xl px-3 py-3.5 text-base font-semibold hover:bg-[var(--mint)] ${active(n) ? "bg-[var(--mint)] text-[var(--teal-d)]" : ""}`}>
              <T en={n.en} ar={n.ar} />
            </Link>
          ))}
          <Link href={BOOK} onClick={() => setOpen(false)} className="am-btn am-btn-primary mt-2 w-full"><T en="Book now" ar="احجز الآن" /></Link>
        </nav>
      )}
    </header>
  );
}

export function Hero() {
  const now = useNow();
  const open = now ? statusNow(now).open : null;
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[var(--mint)] via-white to-white">
      <div className="am-aurora" aria-hidden><i /><i /><i /></div>
      <div className="am-dots pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto grid grid-cols-1 max-w-6xl items-center gap-12 px-5 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 md:grid-cols-[1.1fr_0.9fr] md:gap-6 lg:gap-10 lg:pt-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-sm font-semibold shadow-sm">
            <span className={`h-2.5 w-2.5 rounded-full ${open === null ? "bg-gray-300" : open ? "bg-emerald-500" : "bg-amber-500"}`} />
            {open === null ? <T en={CLINIC.city.en} ar={CLINIC.city.ar} /> : open ? <T en={`Open now · ${cityShort("en")}`} ar={`مفتوح الآن · ${cityShort("ar")}`} /> : <T en="Closed now · book for later" ar="مغلق الآن · احجز لوقت لاحق" />}
          </p>
          <h1 className="mt-5 text-[2.15rem] font-extrabold leading-[1.1] tracking-tight sm:text-5xl md:text-[2.45rem] lg:text-[3.15rem] xl:text-[3.5rem] [.am-ar_&]:leading-[1.35]">
            <T en="A healthier smile," ar="ابتسامة أكثر صحة،" />
            <span className="am-text-grad block"><T en="booked in 30 seconds." ar="تحجزها في 30 ثانية." /></span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-[var(--ink)]/70">
            <T
              en={`Gentle, modern dental care in ${cityShort("en")}. Book online, or ask our assistant anything, in English or Arabic, any time of day.`}
              ar={`رعاية أسنان حديثة ولطيفة في ${cityShort("ar")}. احجز عبر الإنترنت أو اسأل مساعدنا عن أي شيء بالعربية أو الإنجليزية في أي وقت.`}
            />
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
            <Link href={BOOK} className="am-btn am-btn-primary"><Icon name="calendar" className="h-5 w-5" /><T en="Book appointment" ar="احجز موعداً" /></Link>
            <button type="button" onClick={() => openChat()} className="am-btn am-btn-ghost"><Icon name="chat" className="h-5 w-5" /><T en="Chat with our assistant" ar="تحدث مع المساعد" /></button>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-[var(--line)] pt-6">
            <div>
              <dt className="sr-only">Google rating</dt>
              <dd className="text-2xl font-extrabold"><CountUp to={CLINIC.rating} decimals={1} /><span className="ms-1 text-[var(--gold)]">★</span></dd>
              <dd className="text-xs text-[var(--ink)]/60">{CLINIC.reviews} <T en="Google reviews" ar="تقييم على جوجل" /></dd>
            </div>
            <div>
              <dd className="text-2xl font-extrabold"><CountUp to={2} /></dd>
              <dd className="text-xs text-[var(--ink)]/60"><T en="Languages" ar="لغتان" /></dd>
            </div>
            <div>
              <dd className="text-2xl font-extrabold">24/7</dd>
              <dd className="text-xs text-[var(--ink)]/60"><T en="Assistant online" ar="المساعد متصل" /></dd>
            </div>
          </dl>
        </div>

        <Hero3D />
      </div>
    </section>
  );
}

export function TrustStrip() {
  const items: { icon: AmIcon; en: string; ar: string }[] = [
    { icon: "star", en: `${CLINIC.rating} on Google (${CLINIC.reviews} reviews)`, ar: `${CLINIC.rating} على جوجل (${CLINIC.reviews} تقييم)` },
    { icon: "pin", en: CLINIC.city.en, ar: CLINIC.city.ar },
    { icon: "globe", en: "English & Arabic", ar: "العربية والإنجليزية" },
    { icon: "shield", en: "Clear prices before treatment", ar: "أسعار واضحة قبل العلاج" },
  ];
  return (
    <div className="relative border-y border-[var(--line)] bg-white/80 backdrop-blur">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-3 px-5 py-5 sm:px-6 lg:grid-cols-4">
        {items.map((i) => (
          <li key={i.en} className="flex items-center gap-2.5 text-[13px] font-semibold sm:text-sm">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--mint)] text-[var(--teal-d)]"><Icon name={i.icon} className="h-5 w-5" /></span>
            <T en={i.en} ar={i.ar} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Treatments({ limit, page = false }: { limit?: number; page?: boolean }) {
  const lang = useLang();
  return (
    <section className={`px-5 sm:px-6 ${page ? "pb-16 pt-4 sm:pb-24" : "py-16 sm:py-24"}`}>
      <div className="mx-auto max-w-6xl">
        {!page && (
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="am-eyebrow"><T en="Treatments" ar="العلاجات" /></p>
            <h2 className="am-h2"><T en="Everything for your whole family" ar="كل ما تحتاجه أسرتك" /></h2>
            <p className="mt-3 text-[var(--ink)]/70"><T en={CLINIC.demo ? "Tap a treatment to learn more. Starting prices are samples; the clinic confirms the final price before any work." : "Tap a treatment to learn more. The clinic confirms the final price before any work."} ar={CLINIC.demo ? "اضغط على العلاج لمعرفة المزيد. الأسعار المعروضة نموذجية، وتؤكد العيادة السعر النهائي قبل أي إجراء." : "اضغط على العلاج لمعرفة المزيد. تؤكد العيادة السعر النهائي قبل أي إجراء."} /></p>
          </Reveal>
        )}
        <div className={`${page ? "" : "mt-12"} grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4`}>
          {TREATMENTS.slice(0, limit).map((t, i) => (
            <Reveal key={t.id} delay={(i % 4) * 70}>
              <Tilt max={5} className="h-full">
              <Link
                href={`${BASE}/treatments/${t.id}`}
                className="group flex h-full flex-col rounded-3xl border border-[var(--line)] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[var(--teal)]/50 hover:shadow-[0_24px_50px_-28px_rgba(10,110,107,.55)]"
              >
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--mint)] text-[var(--teal-d)] transition group-hover:bg-[var(--teal)] group-hover:text-white"><Icon name={t.icon} className="h-7 w-7" /></span>
                <h3 className="mt-5 text-lg font-bold">{t.name[lang]}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-[var(--ink)]/65">{t.desc[lang]}</p>
                <p className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4 text-sm">
                  <span className="font-bold"><span className="font-medium text-[var(--ink)]/55"><T en="from " ar="من " /></span>{money(t.from, lang)}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[var(--teal)]"><T en="Details" ar="التفاصيل" /><Icon name="arrow" className="h-4 w-4 rtl:-scale-x-100" /></span>
                </p>
              </Link>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AssistantShowcase() {
  const lang = useLang();
  const points: { icon: AmIcon; en: [string, string]; ar: [string, string] }[] = [
    { icon: "chat", en: ["Answers in seconds", "Treatments, prices, hours, directions, day or night."], ar: ["إجابات في ثوانٍ", "العلاجات والأسعار والمواعيد والاتجاهات، ليلاً ونهاراً."] },
    { icon: "calendar", en: ["Books the appointment", "Finds a free slot and confirms it, no phone tag."], ar: ["يحجز الموعد", "يجد وقتاً متاحاً ويؤكده دون اتصالات متكررة."] },
    { icon: "bell", en: ["Sends reminders", "WhatsApp reminders cut no-shows and empty chairs."], ar: ["يرسل التذكيرات", "تذكيرات واتساب تقلل الغياب والمقاعد الفارغة."] },
    { icon: "user", en: ["Hands over to your team", "Urgent or tricky? It passes the chat to a human."], ar: ["يحوّل لفريقك", "حالة عاجلة أو معقدة؟ يحوّل المحادثة إلى موظف."] },
  ];
  return (
    <section className="relative overflow-hidden bg-[var(--navy)] px-5 py-16 text-white sm:px-6 sm:py-24">
      <div className="am-aurora opacity-60" aria-hidden><i /><i /><i /></div>
      <div className="relative mx-auto grid grid-cols-1 max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="text-sm font-bold uppercase tracking-[.14em] text-[#5eead4] [.am-ar_&]:tracking-normal"><T en="Your AI assistant" ar="مساعدك الذكي" /></p>
          <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl [.am-ar_&]:leading-[1.4]"><T en="A receptionist that never sleeps" ar="موظف استقبال لا ينام" /></h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/70">
            <T
              en="On your WhatsApp number and this website, the assistant replies instantly in English or Arabic, and your team only steps in when it matters."
              ar="على رقم واتساب الخاص بكم وموقعكم، يرد المساعد فوراً بالعربية أو الإنجليزية، ولا يتدخل فريقكم إلا عند الحاجة."
            />
          </p>
          <ul className="mt-8 space-y-5">
            {points.map((p) => (
              <li key={p.en[0]} className="flex gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-[#5eead4]"><Icon name={p.icon} className="h-6 w-6" /></span>
                <span>
                  <span className="block font-bold">{p[lang][0]}</span>
                  <span className="text-[15px] text-white/65">{p[lang][1]}</span>
                </span>
              </li>
            ))}
          </ul>
          {CLINIC.demo && (
          <p className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm leading-relaxed text-white/75">
            <T
              en="This is a live demo you can type to. Try: “How much is whitening?”, “I have a toothache”, or “احجز موعد”. The real version learns your exact prices, doctors and hours."
              ar="هذا عرض حي يمكنك الكتابة إليه. جرّب: «How much is whitening?» أو «عندي ألم في سني» أو «احجز موعد». النسخة الحقيقية تتعلم أسعاركم وأطباءكم ومواعيدكم بدقة."
            />
          </p>
          )}
        </div>

        <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("amana:open-chat"))} className="am-btn am-btn-light am-openchat w-full">
          <Icon name="chat" className="h-5 w-5" />
          <T en="Open the assistant" ar="افتح المساعد" />
        </button>

        <div className="am-stage am-deskonly mx-auto w-full max-w-[380px]">
          <Tilt max={7} glare={false}>
          <div className="rounded-[2.6rem] bg-gradient-to-b from-[#1b4452] to-[#0a1d25] p-3 shadow-[0_40px_90px_-30px_rgba(0,0,0,.8)] ring-1 ring-white/10">
            <div className="relative h-[560px] overflow-hidden rounded-[2rem] bg-white sm:h-[620px]">
              <div className="absolute inset-x-0 top-0 z-10 mx-auto h-5 w-28 rounded-b-2xl bg-[#0a1d25]" />
              <div className="h-full pt-0">
                <ChatAssistant key={lang} variant="embedded" />
              </div>
            </div>
          </div>
          </Tilt>
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps: { n: string; en: [string, string]; ar: [string, string] }[] = [
    { n: "1", en: ["Patient writes", "On WhatsApp or the website, any time."], ar: ["المريض يكتب", "عبر واتساب أو الموقع في أي وقت."] },
    { n: "2", en: ["Assistant replies", "Answers questions and offers free slots."], ar: ["المساعد يرد", "يجيب عن الأسئلة ويعرض المواعيد المتاحة."] },
    { n: "3", en: ["Booking confirmed", "It lands on your dashboard straight away."], ar: ["تأكيد الحجز", "يظهر فوراً في لوحة التحكم."] },
    { n: "4", en: ["Reminder & follow-up", "WhatsApp reminder before, thank-you after."], ar: ["تذكير ومتابعة", "تذكير واتساب قبل الموعد وشكر بعده."] },
  ];
  const lang = useLang();
  return (
    <section className="px-5 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="am-eyebrow"><T en="How it works" ar="كيف يعمل" /></p>
          <h2 className="am-h2"><T en="From first message to filled chair" ar="من أول رسالة إلى موعد مؤكد" /></h2>
        </Reveal>
        <ol className="relative mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <span className="pointer-events-none absolute inset-x-[12%] top-[2.4rem] hidden h-0.5 bg-gradient-to-r from-transparent via-[var(--teal)]/30 to-transparent lg:block" aria-hidden />
          {steps.map((s, i) => (
            <li key={s.n} className="relative">
              <Reveal delay={i * 80} className="h-full">
                <Tilt max={5} className="h-full">
                  <div className="am-lift relative h-full rounded-3xl border border-[var(--line)] bg-gradient-to-b from-white to-[var(--bg)] p-6 shadow-[0_18px_40px_-30px_rgba(10,110,107,.5)]">
                    <span className="am-grad grid h-12 w-12 place-items-center rounded-2xl text-lg font-extrabold text-white shadow-[0_12px_24px_-10px_rgba(15,143,139,.8)] ring-4 ring-white">{s.n}</span>
                    <h3 className="mt-4 text-lg font-bold">{s[lang]?.[0]}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--ink)]/65">{s[lang]?.[1]}</p>
                  </div>
                </Tilt>
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal className="mt-8 text-center">
          <Link href={`${BASE}/dashboard`} className="am-btn am-btn-ghost"><Icon name="chart" className="h-5 w-5" /><T en="See the doctor's dashboard" ar="شاهد لوحة تحكم الطبيب" /></Link>
        </Reveal>
      </div>
    </section>
  );
}

export function Visit({ bare = false }: { bare?: boolean }) {
  const now = useNow();
  const today = now?.getDay();
  return (
    <section className="bg-[var(--bg)] px-5 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        {!bare && (
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="am-eyebrow"><T en="Visit us" ar="زورنا" /></p>
            <h2 className="am-h2"><T en="We'd love to see you" ar="يسعدنا استقبالك" /></h2>
          </Reveal>
        )}
        <div className={`${bare ? "" : "mt-12"} grid grid-cols-1 gap-5 lg:grid-cols-2`}>
          <Reveal className="rounded-3xl border border-[var(--line)] bg-white p-6 sm:p-8">
            <h3 className="flex items-center gap-2 text-xl font-bold"><Icon name="clock" className="text-[var(--teal)]" /><T en={CLINIC.demo ? "Opening hours (sample)" : "Opening hours"} ar={CLINIC.demo ? "مواعيد العمل (نموذجية)" : "مواعيد العمل"} /></h3>
            <ul className="mt-5 divide-y divide-[var(--line)]">
              <HoursRows today={today} />
            </ul>
          </Reveal>
          <Reveal delay={90} className="flex flex-col rounded-3xl border border-[var(--line)] bg-white p-6 sm:p-8">
            <h3 className="flex items-center gap-2 text-xl font-bold"><Icon name="pin" className="text-[var(--teal)]" /><T en="Find us" ar="موقعنا" /></h3>
            <p className="mt-4 text-[var(--ink)]/75">{CLINIC.legal}<br /><T en={CLINIC.city.en} ar={CLINIC.city.ar} /></p>
            <a href={`tel:${CLINIC.tel}`} dir="ltr" className="mt-4 inline-flex items-center gap-2 self-start text-lg font-bold text-[var(--teal-d)]"><Icon name="phone" className="h-5 w-5" />{CLINIC.phone}</a>
            <div className="mt-6 grid grid-cols-1 flex-1 content-end gap-3 sm:grid-cols-2">
              <a href={CLINIC.maps} target="_blank" rel="noreferrer" className="am-btn am-btn-ghost"><Icon name="pin" className="h-5 w-5" /><T en="Open in Google Maps" ar="افتح في الخرائط" /></a>
              <a href={waLink(`Hello ${CLINIC.name}, I would like to book an appointment.`)} target="_blank" rel="noreferrer" className="am-btn am-btn-wa"><Icon name="whatsapp" className="h-5 w-5" /><T en="WhatsApp us" ar="راسلنا واتساب" /></a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function HoursRows({ today }: { today?: number }) {
  const lang = useLang();
  return (
    <>
      {WEEK_ORDER.map((d) => (
        <li key={d} className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 text-[15px] ${today === d ? "font-bold text-[var(--teal-d)]" : ""}`}>
          <span>{fmtWeekday(d, lang)}{today === d && <span className="ms-2 rounded-full bg-[var(--mint)] px-2 py-0.5 text-xs"><T en="Today" ar="اليوم" /></span>}</span>
          <span className={HOURS[d].length ? "" : "text-[var(--ink)]/45"}>{hoursText(d, lang)}</span>
        </li>
      ))}
    </>
  );
}

export function FinalCta() {
  return (
    <section className="px-5 pb-16 sm:px-6 sm:pb-24">
      <div className="am-grad relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] px-6 py-14 text-center text-white sm:px-12 sm:py-20">
        <div className="am-aurora opacity-50" aria-hidden><i /><i /><i /></div>
        <div className="am-dots pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl [.am-ar_&]:leading-[1.4]"><T en="Ready for a healthier smile?" ar="مستعد لابتسامة أكثر صحة؟" /></h2>
        <p className="relative mx-auto mt-3 max-w-xl text-white/85"><T en="Book in under a minute, or message us on WhatsApp." ar="احجز في أقل من دقيقة أو راسلنا عبر واتساب." /></p>
        <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={BOOK} className="am-btn am-btn-light"><Icon name="calendar" className="h-5 w-5" /><T en="Book appointment" ar="احجز موعداً" /></Link>
          <a href={waLink(`Hello ${CLINIC.name}!`)} target="_blank" rel="noreferrer" className="am-btn am-btn-wa"><Icon name="whatsapp" className="h-5 w-5" /><T en="Chat on WhatsApp" ar="تحدث عبر واتساب" /></a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-[var(--line)] bg-white px-5 pb-28 pt-12 sm:px-6">
      <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <Logo className="h-10 w-10" />
            <b className="text-lg">{CLINIC.name}</b>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--ink)]/60">{CLINIC.legal}<br /><T en={CLINIC.city.en} ar={CLINIC.city.ar} /></p>
          <a href={`tel:${CLINIC.tel}`} dir="ltr" className="mt-3 inline-flex items-center gap-2 font-bold text-[var(--teal-d)]"><Icon name="phone" className="h-4 w-4" />{CLINIC.phone}</a>
        </div>
        <nav aria-label="Footer">
          <p className="text-sm font-bold"><T en="Explore" ar="تصفح" /></p>
          <ul className="mt-3 space-y-2 text-sm text-[var(--ink)]/70">
            {NAV.map((n) => (
              <li key={n.href}><Link href={n.href} className="hover:text-[var(--teal-d)] hover:underline"><T en={n.en} ar={n.ar} /></Link></li>
            ))}
            <li><Link href={BOOK} className="font-semibold text-[var(--teal-d)] hover:underline"><T en="Book appointment" ar="احجز موعداً" /></Link></li>
          </ul>
        </nav>
        <p className="text-xs leading-relaxed text-[var(--ink)]/55">
          {CLINIC.demo ? (
            <T
              en={`Demo website and AI assistant prepared by Akshad (Onwebsite) for ${CLINIC.name}. Only the clinic name, phone, city and Google rating are real; treatments, prices and hours are samples. Bookings made here stay in your browser.`}
              ar={`موقع ومساعد ذكي تجريبي أعده أكشاد (Onwebsite) لـ${CLINIC.nameAr}. اسم العيادة والهاتف والمدينة وتقييم جوجل فقط حقيقية، أما العلاجات والأسعار والمواعيد فنموذجية. الحجوزات هنا تبقى في متصفحك.`}
            />
          ) : (
            <>© {new Date().getFullYear()} {CLINIC.legal}</>
          )}
        </p>
      </div>
    </footer>
  );
}

export function PageHeader({ eyebrow, title, desc, crumb }: { eyebrow?: React.ReactNode; title: React.ReactNode; desc?: React.ReactNode; crumb?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[var(--mint)] to-white px-5 pb-10 pt-10 sm:px-6 sm:pb-14 sm:pt-14">
      <div className="am-aurora opacity-60" aria-hidden><i /><i /><i /></div>
      <div className="am-dots pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--ink)]/60">
          <Link href={BASE} className="hover:text-[var(--teal-d)] hover:underline"><T en="Home" ar="الرئيسية" /></Link>
          {crumb}
        </nav>
        {eyebrow && <p className="am-eyebrow mt-4">{eyebrow}</p>}
        <h1 className="mt-2 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl [.am-ar_&]:leading-[1.35]">{title}</h1>
        {desc && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--ink)]/70">{desc}</p>}
      </div>
    </section>
  );
}

export function AssistantTeaser() {
  return (
    <section className="bg-[var(--navy)] px-5 py-16 text-white sm:px-6 sm:py-20">
      <div className="mx-auto grid grid-cols-1 max-w-6xl items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <Reveal>
          <p className="text-sm font-bold uppercase tracking-[.14em] text-[#5eead4] [.am-ar_&]:tracking-normal"><T en="Your AI assistant" ar="مساعدك الذكي" /></p>
          <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl [.am-ar_&]:leading-[1.4]"><T en="A receptionist that never sleeps" ar="موظف استقبال لا ينام" /></h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/70"><T en="Answers questions, books appointments and sends WhatsApp reminders in English or Arabic, any hour of the day." ar="يجيب عن الأسئلة ويحجز المواعيد ويرسل تذكيرات واتساب بالعربية والإنجليزية في أي ساعة." /></p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={`${BASE}/assistant`} className="am-btn am-btn-light"><Icon name="chat" className="h-5 w-5" /><T en="Try the assistant" ar="جرّب المساعد" /></Link>
            <button type="button" onClick={() => openChat("cmd:book")} className="am-btn border border-white/25 text-white hover:bg-white/10"><Icon name="calendar" className="h-5 w-5" /><T en="Book with the assistant" ar="احجز عبر المساعد" /></button>
          </div>
        </Reveal>
        <Reveal delay={100} className="grid grid-cols-2 gap-3">
          {[["24/7", "Always on", "متاح دائماً"], ["2", "Languages", "لغتان"], ["30s", "To book", "للحجز"], ["−", "No-shows", "أقل غياباً"]].map(([n, en, ar]) => (
            <div key={en} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-3xl font-extrabold text-[#5eead4]">{n}</p>
              <p className="mt-1 text-sm text-white/70"><T en={en} ar={ar} /></p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
