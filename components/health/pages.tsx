import Link from "next/link";
import Icon, { WhatsAppIcon } from "./Icon";
import Booking from "./Booking";
import type { ShellBiz } from "./Shell";
import { generalFaqs, taglineFor, type Dept, type HealthBiz } from "@/lib/health";

type P = { b: HealthBiz; s: ShellBiz; depts: Dept[] };

const base = (s: ShellBiz) => `/health/${s.slug}`;
const wrap = "mx-auto max-w-6xl px-4";

function Head({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-[var(--c2)]">{kicker}</p>
      <h2 className="text-2xl font-extrabold leading-tight text-[var(--dark)] sm:text-3xl">{title}</h2>
      {sub && <p className="mt-3 text-slate-600">{sub}</p>}
    </div>
  );
}

function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {items.map((f) => (
        <details key={f.q} className="group p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-[var(--dark)]">
            {f.q}
            <Icon name="chev" className="h-4 w-4 shrink-0 transition group-open:rotate-90" />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

function CtaBand({ s }: { s: ShellBiz }) {
  return (
    <section className="bg-[var(--c1)]">
      <div className={`${wrap} flex flex-col items-start justify-between gap-5 py-10 sm:flex-row sm:items-center`}>
        <div>
          <h3 className="text-2xl font-extrabold text-white">Need to see a doctor?</h3>
          <p className="mt-1 text-white/80">Book in 30 seconds. We will confirm on WhatsApp or phone.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={`${base(s)}/book`} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-[var(--c1)] active:scale-95"><Icon name="calendar" className="h-4 w-4" /> Book Appointment</Link>
          {s.tel && <a href={`tel:${s.tel}`} className="inline-flex items-center gap-2 rounded-full border border-white/50 px-6 py-3 font-bold text-white active:scale-95"><Icon name="phone" className="h-4 w-4" /> {s.phone}</a>}
        </div>
      </div>
    </section>
  );
}

function PageHero({ title, sub, crumbs, s }: { title: string; sub?: string; crumbs: string; s: ShellBiz }) {
  return (
    <section className="bg-gradient-to-br from-[var(--dark)] to-[var(--c1)] text-white">
      <div className={`${wrap} py-12 sm:py-16`}>
        <p className="mb-3 text-xs font-semibold text-white/70"><Link href={base(s)} className="hover:text-white">Home</Link> / {crumbs}</p>
        <h1 className="max-w-3xl text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h1>
        {sub && <p className="mt-3 max-w-2xl text-white/80">{sub}</p>}
      </div>
    </section>
  );
}

function MapEmbed({ s }: { s: ShellBiz }) {
  const q = new URL(s.mapUrl).searchParams.get("query") ?? s.name;
  return (
    <iframe title={`${s.name} on Google Maps`} loading="lazy" className="h-80 w-full rounded-2xl border border-slate-200" src={`https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`} />
  );
}

function DeptCard({ d, s }: { d: Dept; s: ShellBiz }) {
  return (
    <Link href={`${base(s)}/departments/${d.slug}`} className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-[var(--c1)] hover:shadow-lg">
      <span className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-[var(--soft)] text-[var(--c1)] transition group-hover:bg-[var(--c1)] group-hover:text-white"><Icon name={d.icon} className="h-6 w-6" /></span>
      <h3 className="font-extrabold text-[var(--dark)]">{d.name}</h3>
      <p className="text-xs font-semibold text-[var(--c2)]">{d.hi}</p>
      <p className="mt-2 flex-1 text-sm text-slate-600">{d.blurb}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[var(--c1)]">Learn more <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1" /></span>
    </Link>
  );
}

export function HomePage({ b, s, depts }: P) {
  const t = taglineFor(b);
  const timing = b.open24 ? "24 x 7" : b.opens ? `From ${b.opens}` : "Call";
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-[var(--dark)] via-[var(--dark)] to-[var(--c1)] text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[var(--c2)]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-10 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className={`${wrap} relative grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.15fr_.85fr] lg:items-center`}>
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold ring-1 ring-white/20">
              {s.hasRating ? <><Icon name="star" className="h-3.5 w-3.5 text-amber-300" fill /> {b.rating.toFixed(1)} on Google · {b.reviews.toLocaleString("en-IN")} patient reviews</> : <><Icon name="pin" className="h-3.5 w-3.5" /> {s.city}</>}
            </span>
            <h1 className="mt-5 text-[2rem] font-extrabold leading-[1.1] sm:text-5xl">{b.name}</h1>
            <p className="mt-3 text-xl font-semibold text-white/90 sm:text-2xl">{t.en}</p>
            {t.hi && <p className="mt-1 text-white/70" dir="auto">{t.hi}</p>}
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={`${base(s)}/book`} className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-extrabold text-[var(--c1)] shadow-lg transition active:scale-95"><Icon name="calendar" className="h-5 w-5" /> Book Appointment</Link>
              {s.tel && <a href={`tel:${s.tel}`} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-7 py-3.5 font-bold transition hover:bg-white/10 active:scale-95"><Icon name="phone" className="h-5 w-5" /> {s.phone}</a>}
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-white/70"><Icon name="pin" className="h-4 w-4" /> {s.address ? `${s.address}, ` : ""}{s.city}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["calendar", "Book Appointment", "Pick date and time", `${base(s)}/book`],
              ["stethoscope", b.type === "hospital" ? "Departments" : "Treatments", `${depts.length} areas of care`, `${base(s)}/departments`],
              [s.tel ? "phone" : "pin", s.tel ? (b.open24 ? "Emergency Call" : "Call Us") : "Find Us", s.tel ? s.phone : "Open in Maps", s.tel ? `tel:${s.tel}` : s.mapUrl],
              ["pin", "Get Directions", "Google Maps", s.mapUrl],
            ].map(([ic, t1, t2, href]) => (
              <Link key={t1} href={href} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20 active:scale-95">
                <Icon name={ic} className="mb-3 h-7 w-7 text-white" />
                <p className="font-bold">{t1}</p>
                <p className="text-xs text-white/70">{t2}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-slate-100 bg-white">
        <div className={`${wrap} grid grid-cols-2 gap-6 py-8 text-center sm:grid-cols-4`}>
          {[
            s.hasRating ? [b.rating.toFixed(1) + " ★", "Google rating"] : ["Online", "Booking"],
            s.hasRating ? [b.reviews.toLocaleString("en-IN"), "Patient reviews"] : [s.city, "Location"],
            [timing, b.open24 ? "Emergency & care" : "Opening"],
            [String(depts.length), b.type === "hospital" ? "Departments" : "Treatment areas"],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="text-3xl font-extrabold text-[var(--c1)]">{n}</p>
              <p className="text-sm text-slate-500">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-14">
        <div className={wrap}>
          <Head kicker={b.type === "hospital" ? "Our departments" : "Our treatments"} title={b.type === "hospital" ? "Expert care across every speciality you need" : "What we treat"} sub="Tap any card to see conditions, care and how to book." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {depts.map((d) => (<DeptCard key={d.slug} d={d} s={s} />))}
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className={wrap}>
          <Head kicker="Why patients choose us" title="Care that feels close to home" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["heart", "Caring, respectful staff", "Every patient and family is heard and explained to in simple language."],
              ["clock", b.open24 ? "Open 24 hours" : "Simple appointments", b.open24 ? "Help is available day and night, including emergencies." : "Book your slot online and avoid long waiting."],
              ["shield", "Clear treatment plans", "You know what is wrong, what we will do, and what it will take."],
              ["pin", `Right here in ${s.city}`, "No long travel to big cities for everyday and urgent care."],
            ].map(([ic, t1, t2]) => (
              <div key={t1} className="rounded-2xl border border-slate-200 p-6">
                <span className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-[var(--c1)] text-white"><Icon name={ic} className="h-6 w-6" /></span>
                <h3 className="font-extrabold text-[var(--dark)]">{t1}</h3>
                <p className="mt-2 text-sm text-slate-600">{t2}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {s.hasRating && <section className="bg-[var(--soft)] py-14">
        <div className={`${wrap} grid gap-8 lg:grid-cols-2 lg:items-center`}>
          <div>
            <Head kicker="Patient trust" title={`${b.rating.toFixed(1)} out of 5 from ${b.reviews.toLocaleString("en-IN")} Google reviews`} sub={`Patients in ${s.city} rate us on Google. Read what they say, or add your own review after your visit.`} />
            <a href={s.mapUrl} className="inline-flex items-center gap-2 rounded-full bg-[var(--c1)] px-6 py-3 font-bold text-white active:scale-95"><Icon name="star" className="h-4 w-4" fill /> Read reviews on Google</a>
          </div>
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
            <p className="text-6xl font-extrabold text-[var(--c1)]">{b.rating.toFixed(1)}</p>
            <div className="my-2 flex justify-center gap-1 text-amber-400">{Array.from({ length: 5 }, (_, i) => (<Icon key={i} name="star" className="h-6 w-6" fill />))}</div>
            <p className="text-sm text-slate-500">{b.reviews.toLocaleString("en-IN")} reviews on Google</p>
          </div>
        </div>
      </section>}

      <section className="py-14">
        <div className={wrap}>
          <Head kicker="How it works" title="Get care in three simple steps" />
          <div className="grid gap-5 sm:grid-cols-3">
            {[["1", "Choose", "Pick the department you need."], ["2", "Book", "Select a date and time, then send on WhatsApp."], ["3", "Visit", "Come at your slot. Bring old reports."]].map(([n, t1, t2]) => (
              <div key={n} className="flex gap-4 rounded-2xl border border-slate-200 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--c1)] text-lg font-extrabold text-white">{n}</span>
                <div><h3 className="font-extrabold text-[var(--dark)]">{t1}</h3><p className="text-sm text-slate-600">{t2}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-14">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_1.1fr]`}>
          <div><Head kicker="Questions" title="Frequently asked questions" /></div>
          <Faq items={generalFaqs(b)} />
        </div>
      </section>

      <section className="py-14">
        <div className={`${wrap} grid gap-8 lg:grid-cols-2`}>
          <div>
            <Head kicker="Find us" title={`Visit us in ${s.city}`} />
            <ul className="space-y-4 text-slate-700">
              <li className="flex gap-3"><Icon name="pin" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--c1)]" />{s.address ? `${s.address}, ` : ""}{s.place}</li>
              {s.tel && <li className="flex gap-3"><Icon name="phone" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--c1)]" /><a href={`tel:${s.tel}`} className="font-bold">{s.phone}</a></li>}
              <li className="flex gap-3"><Icon name="clock" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--c1)]" />{b.open24 ? "Open 24 hours" : b.opens ? `Opens ${b.opens}` : "Call to confirm timings"}</li>
            </ul>
          </div>
          <MapEmbed s={s} />
        </div>
      </section>
      <CtaBand s={s} />
    </>
  );
}

export function AboutPage({ b, s, depts }: P) {
  return (
    <>
      <PageHero s={s} crumbs="About" title={`About ${b.name}`} sub={`Trusted healthcare for the people of ${s.city} and nearby towns.`} />
      <section className="py-14">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[1.2fr_.8fr]`}>
          <div className="space-y-4 leading-relaxed text-slate-700">
            <p>{b.name} provides {b.type === "hospital" ? "hospital and doctor consultation services" : "specialist consultation and treatment"} in {s.place}.{s.hasRating ? ` Our patients rate us ${b.rating.toFixed(1)} out of 5 on Google across ${b.reviews.toLocaleString("en-IN")} reviews, and we work every day to keep that trust.` : " We work every day to earn the trust of every patient."}</p>
            <p>We believe good treatment starts with listening. Our team explains your condition in simple language, suggests only the tests and medicines you need, and stays available for your questions after the visit.</p>
            <p className="rounded-xl bg-[var(--soft)] p-4 text-sm text-slate-600"><b className="text-[var(--dark)]">For the owner:</b> this page will carry your real story, founding year, achievements and team photos. Send them on WhatsApp and we add them.</p>
          </div>
          <div className="space-y-3">
            {[["Our promise", "Honest advice and respectful care for every patient."], ["Our care", `${depts.length} areas of care under one roof.`], ["Our location", `${s.address ? s.address + ", " : ""}${s.city}`]].map(([t1, t2]) => (
              <div key={t1} className="rounded-2xl border border-slate-200 p-5"><h3 className="font-extrabold text-[var(--c1)]">{t1}</h3><p className="text-sm text-slate-600">{t2}</p></div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-slate-50 py-14">
        <div className={wrap}>
          <Head kicker="Our values" title="What guides us" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[["heart", "Compassion", "We treat every patient like family."], ["shield", "Safety", "Clean, careful and responsible treatment."], ["check", "Honesty", "Clear advice, fair approach."], ["clock", "Time", "Respect for your time with easy booking."]].map(([ic, t1, t2]) => (
              <div key={t1} className="rounded-2xl bg-white p-6 shadow-sm"><Icon name={ic} className="mb-3 h-7 w-7 text-[var(--c1)]" /><h3 className="font-extrabold text-[var(--dark)]">{t1}</h3><p className="text-sm text-slate-600">{t2}</p></div>
            ))}
          </div>
        </div>
      </section>
      <CtaBand s={s} />
    </>
  );
}

export function DepartmentsPage({ b, s, depts }: P) {
  return (
    <>
      <PageHero s={s} crumbs={b.type === "hospital" ? "Departments" : "Treatments"} title={b.type === "hospital" ? "Our Departments" : "Our Treatments"} sub="Find the right care for you or your family." />
      <section className="py-14">
        <div className={`${wrap} grid gap-4 sm:grid-cols-2 lg:grid-cols-3`}>
          {depts.map((d) => (<DeptCard key={d.slug} d={d} s={s} />))}
        </div>
      </section>
      <CtaBand s={s} />
    </>
  );
}

export function DeptPage({ b, s, depts, d }: P & { d: Dept }) {
  const others = depts.filter((x) => x.slug !== d.slug);
  const faqs = [
    { q: `When should I see a doctor for ${d.name.toLowerCase()} problems?`, a: `If symptoms last more than a few days, keep coming back, or get worse, please see a doctor. In an emergency, call immediately${s.phone ? ` on ${s.phone}` : ""} or go to the nearest hospital.` },
    ...generalFaqs(b).slice(0, 2),
  ];
  return (
    <>
      <PageHero s={s} crumbs={`${b.type === "hospital" ? "Departments" : "Treatments"} / ${d.name}`} title={d.name} sub={d.blurb} />
      <section className="py-14">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[1.3fr_.7fr]`}>
          <div className="space-y-12">
            <div>
              <Head kicker={d.hi} title="Conditions we treat" />
              <ul className="grid gap-3 sm:grid-cols-2">
                {d.conditions.map((c) => (<li key={c} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 font-semibold text-slate-800"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--soft)] text-[var(--c1)]"><Icon name="check" className="h-4 w-4" /></span>{c}</li>))}
              </ul>
            </div>
            <div>
              <Head kicker="Your care" title="How we help" />
              <ol className="space-y-3">
                {d.care.map((c, i) => (<li key={c} className="flex items-center gap-4 rounded-xl bg-[var(--soft)] p-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--c1)] font-extrabold text-white">{i + 1}</span><span className="font-semibold text-slate-800">{c}</span></li>))}
              </ol>
            </div>
            <div>
              <Head kicker="Questions" title="Good to know" />
              <Faq items={faqs} />
            </div>
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
              <h3 className="text-lg font-extrabold text-[var(--dark)]">Book a consultation</h3>
              <p className="mt-1 text-sm text-slate-600">{d.name} at {b.name}</p>
              <Link href={`${base(s)}/book`} className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[var(--c1)] py-3.5 font-bold text-white active:scale-95"><Icon name="calendar" className="h-4 w-4" /> Book Appointment</Link>
              {s.tel && <a href={`tel:${s.tel}`} className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-slate-300 py-3.5 font-bold active:scale-95"><Icon name="phone" className="h-4 w-4" /> {s.phone}</a>}
              {s.wa && <a href={s.wa} className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-[#25d366] py-3.5 font-bold text-white active:scale-95"><WhatsAppIcon className="h-4 w-4" /> WhatsApp us</a>}
            </div>
          </aside>
        </div>
      </section>
      {others.length > 0 && (
        <section className="bg-slate-50 py-14">
          <div className={wrap}>
            <Head kicker="Explore more" title="Other departments" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{others.slice(0, 3).map((x) => (<DeptCard key={x.slug} d={x} s={s} />))}</div>
          </div>
        </section>
      )}
      <CtaBand s={s} />
    </>
  );
}

export function DoctorsPage({ b, s, depts }: P) {
  const known = b.doctors ?? [];
  return (
    <>
      <PageHero s={s} crumbs="Doctors" title="Our Doctors" sub="Experienced consultants by department." />
      <section className="py-14">
        <div className={wrap}>
          {known.length > 0 && (
            <div className="mb-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {known.map((x) => (
                <div key={x.name} className="rounded-2xl border border-slate-200 p-6 text-center shadow-sm">
                  <div className="mx-auto mb-4 grid h-24 w-24 place-items-center rounded-full bg-[var(--soft)] text-[var(--c1)]"><Icon name="user" className="h-12 w-12" /></div>
                  <h3 className="text-lg font-extrabold text-[var(--dark)]">{x.name}</h3>
                  <p className="text-sm font-semibold text-[var(--c2)]">{x.role}</p>
                  {x.qual && <p className="mt-1 text-sm text-slate-500">{x.qual}</p>}
                  <Link href={`${base(s)}/book`} className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--c1)] px-5 py-2.5 text-sm font-bold text-white active:scale-95">Book with {x.name.split(" ")[0]} {x.name.split(" ")[1] ?? ""}</Link>
                </div>
              ))}
            </div>
          )}
          <Head kicker="Specialists" title="Consultants by department" sub="Doctor names, photos and qualifications are added here once the clinic shares them." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {depts.map((d) => (
              <div key={d.slug} className="flex items-center gap-4 rounded-2xl border border-dashed border-slate-300 p-5">
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[var(--soft)] text-[var(--c1)]"><Icon name={d.icon} className="h-7 w-7" /></div>
                <div><p className="font-extrabold text-[var(--dark)]">Consultant, {d.name.replace(/ \(.*\)/, "")}</p><p className="text-xs text-slate-500">Name and photo added at launch</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CtaBand s={s} />
    </>
  );
}

export function FacilitiesPage({ b, s }: P) {
  const items: [string, string, string][] = [
    ["stethoscope", "OPD Consultations", "Meet specialist doctors with a prior appointment or walk-in."],
    ["bed", "In-patient Care", "Comfortable admission with regular doctor and nursing rounds."],
    ["flask", "Lab & Diagnostics", "Blood and urine tests with timely reports."],
    ["scan", "Imaging", "X-ray and ultrasound support for faster diagnosis."],
    ["pill", "Pharmacy Support", "Ask the front desk about medicines available on site."],
    ["ambulance", b.open24 ? "24-hour Emergency" : "Emergency Guidance", b.open24 ? "Round-the-clock emergency help. Call before you travel." : "Call us for guidance on where to go in an emergency."],
  ];
  return (
    <>
      <PageHero s={s} crumbs="Facilities" title="Facilities & Services" sub="What you can expect when you visit." />
      <section className="py-14">
        <div className={`${wrap} grid gap-5 sm:grid-cols-2 lg:grid-cols-3`}>
          {items.map(([ic, t1, t2]) => (
            <div key={t1} className="rounded-2xl border border-slate-200 p-6">
              <span className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-[var(--c1)] text-white"><Icon name={ic} className="h-6 w-6" /></span>
              <h3 className="font-extrabold text-[var(--dark)]">{t1}</h3>
              <p className="mt-2 text-sm text-slate-600">{t2}</p>
            </div>
          ))}
        </div>
        <p className={`${wrap} mt-8 text-sm text-slate-500`}>Facilities shown are typical for {b.type === "hospital" ? "a hospital" : "a clinic"} and will be updated with your exact list.</p>
      </section>
      <CtaBand s={s} />
    </>
  );
}

export function BookPage({ b, s }: P) {
  return (
    <>
      <PageHero s={s} crumbs="Book Appointment" title="Book an Appointment" sub="Choose a department, date and time. We confirm on WhatsApp or phone." />
      <section className="bg-slate-50 py-12">
        <div className={`${wrap} grid gap-8 lg:grid-cols-[1.4fr_.6fr]`}>
          <Booking name={b.name} tel={s.tel} wa={!!s.wa} open24={b.open24} depts={s.depts} mapUrl={s.mapUrl} />
          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-extrabold text-[var(--dark)]">Prefer to talk?</h3>
              {s.tel ? <a href={`tel:${s.tel}`} className="mt-3 flex items-center gap-2 text-lg font-extrabold text-[var(--c1)]"><Icon name="phone" className="h-5 w-5" /> {s.phone}</a> : <p className="mt-2 text-sm text-slate-600">Find us on Google Maps for the phone number.</p>}
              <p className="mt-1 text-sm text-slate-500">{b.open24 ? "Open 24 hours" : b.opens ? `Opens ${b.opens}` : "Call to confirm timings"}</p>
            </div>
            <div className="rounded-2xl bg-[var(--soft)] p-6 text-sm text-slate-700">
              <h3 className="mb-2 font-extrabold text-[var(--dark)]">Please bring</h3>
              <ul className="list-disc space-y-1 pl-5"><li>Old prescriptions and reports</li><li>Photo ID</li><li>List of current medicines</li></ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

export function ContactPage({ b, s }: P) {
  return (
    <>
      <PageHero s={s} crumbs="Contact" title="Contact Us" sub="We are happy to help. Call, message or visit." />
      <section className="py-14">
        <div className={`${wrap} grid gap-8 lg:grid-cols-[.8fr_1.2fr]`}>
          <div className="space-y-4">
            {[
              ["pin", "Address", `${s.address ? s.address + ", " : ""}${s.place}`, s.mapUrl],
              ...(s.tel ? [["phone", "Phone", s.phone, `tel:${s.tel}`]] : []),
              ["clock", "Timing", b.open24 ? "Open 24 hours" : b.opens ? `Opens ${b.opens}` : "Call to confirm timings", ""],
            ].map(([ic, t1, t2, href]) => (
              <div key={t1} className="flex gap-4 rounded-2xl border border-slate-200 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--soft)] text-[var(--c1)]"><Icon name={ic} /></span>
                <div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{t1}</p>{href ? <a href={href} className="font-bold text-[var(--dark)]">{t2}</a> : <p className="font-bold text-[var(--dark)]">{t2}</p>}</div>
              </div>
            ))}
            {s.wa && <a href={s.wa} className="flex items-center justify-center gap-2 rounded-xl bg-[#25d366] py-4 font-bold text-white active:scale-95"><WhatsAppIcon /> Chat on WhatsApp</a>}
          </div>
          <MapEmbed s={s} />
        </div>
      </section>
      <CtaBand s={s} />
    </>
  );
}
