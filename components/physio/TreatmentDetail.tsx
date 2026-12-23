"use client";

import Link from "next/link";
import { BASE, CLINIC, DETAILS, TREATMENTS, money, treatmentById } from "@/lib/physio/content";
import { openChat } from "@/lib/physio/clock";
import { T, useLang } from "./PhysioLang";
import { Icon } from "./Icon";
import { PageHeader } from "./Sections";

export function TreatmentDetail({ id }: { id: string }) {
  const lang = useLang();
  const t = treatmentById(id)!;
  const d = DETAILS[id];
  const others = TREATMENTS.filter((x) => x.id !== id).slice(0, 3);
  return (
    <>
      <PageHeader
        crumb={
          <>
            <span aria-hidden>/</span>
            <Link href={`${BASE}/treatments`} className="hover:text-[var(--brand-d)] hover:underline"><T en="Treatments" ar="العلاجات" /></Link>
          </>
        }
        eyebrow={<T en="Treatment" ar="علاج" />}
        title={t.name[lang]}
        desc={t.desc[lang]}
      />
      <section className="px-5 pb-16 sm:px-6 sm:pb-24">
        <div className="mx-auto grid grid-cols-1 max-w-6xl gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-[var(--line)] bg-white p-6 sm:p-8">
              <h2 className="text-xl font-bold"><T en="What to expect" ar="ماذا تتوقع" /></h2>
              <ol className="mt-5 space-y-4">
                {d.expect.map((e, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="ph-grad grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-extrabold text-white">{i + 1}</span>
                    <span className="pt-1.5 text-[var(--ink)]/80">{e[lang]}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-3xl border border-[var(--line)] bg-[var(--bg)] p-6 sm:p-8">
              <h2 className="text-xl font-bold">{d.q[lang]}</h2>
              <p className="mt-3 leading-relaxed text-[var(--ink)]/75">{d.a[lang]}</p>
            </div>
          </div>
          <aside className="h-fit rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_30px_70px_-45px_rgba(8,120,70,.6)] sm:p-8 lg:sticky lg:top-28">
            <p className="text-sm font-semibold text-[var(--ink)]/55"><T en={CLINIC.demo ? "Starting from (sample price)" : "Starting from"} ar={CLINIC.demo ? "يبدأ من (سعر نموذجي)" : "يبدأ من"} /></p>
            <p className="mt-1 text-4xl font-extrabold">{money(t.from, lang)}</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-[var(--ink)]/65"><Icon name="clock" className="h-4 w-4" /><T en={`About ${t.mins} minutes`} ar={`حوالي ${t.mins} دقيقة`} /></p>
            <Link href={`${BASE}/book?service=${t.id}`} className="ph-btn ph-btn-primary mt-6 w-full"><Icon name="calendar" className="h-5 w-5" /><T en="Book this treatment" ar="احجز هذا العلاج" /></Link>
            <button type="button" onClick={() => openChat(`svc:${t.id}`)} className="ph-btn ph-btn-ghost mt-3 w-full"><Icon name="chat" className="h-5 w-5" /><T en="Book with the assistant" ar="احجز عبر المساعد" /></button>
            <p className="mt-4 text-xs leading-relaxed text-[var(--ink)]/50"><T en={CLINIC.demo ? "Sample price. The clinic confirms the final price after your exam." : "The clinic confirms the final price after your exam."} ar={CLINIC.demo ? "سعر نموذجي. تؤكد العيادة السعر النهائي بعد الفحص." : "تؤكد العيادة السعر النهائي بعد الفحص."} /></p>
          </aside>
        </div>

        <div className="mx-auto mt-14 max-w-6xl">
          <h2 className="text-xl font-bold"><T en="Other treatments" ar="علاجات أخرى" /></h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {others.map((o) => (
              <Link key={o.id} href={`${BASE}/treatments/${o.id}`} className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-4 transition hover:border-[var(--brand)]/50 hover:shadow-lg">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--tint)] text-[var(--brand-d)]"><Icon name={o.icon} /></span>
                <span className="font-semibold">{o.name[lang]}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
