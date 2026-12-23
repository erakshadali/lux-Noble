import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { T } from "@/components/physio/PhysioLang";
import { Icon, type PhIcon } from "@/components/physio/Icon";
import { Reveal } from "@/components/physio/Reveal";
import { PageHeader } from "@/components/physio/Sections";
import { BASE, CLINIC } from "@/lib/physio/content";

export const metadata: Metadata = { title: `For ${CLINIC.name} | What you get`, robots: { index: false, follow: false } };

type Item = { icon: PhIcon; en: [string, string]; ar: [string, string] };

const GET: Item[] = [
  { icon: "calendar", en: ["Online booking, day and night", "Patients pick a treatment, day and time on their phone. Taken times disappear, so there are no double bookings."], ar: ["حجز عبر الإنترنت ليلاً ونهاراً", "يختار المريض العلاج واليوم والوقت من هاتفه. الأوقات المحجوزة تختفي فلا يحدث حجز مزدوج."] },
  { icon: "chat", en: ["AI assistant in English and Arabic", "Answers questions about treatments, prices and hours, and books the appointment. Urgent cases are passed to your team."], ar: ["مساعد ذكي بالعربية والإنجليزية", "يجيب عن أسئلة العلاجات والأسعار والمواعيد ويحجز الموعد. الحالات العاجلة تُحوَّل إلى فريقكم."] },
  { icon: "bell", en: ["Alerts and reminders", "You see every new booking at once. Reminders go to patients before the visit, which helps against no-shows."], ar: ["تنبيهات وتذكيرات", "ترون كل حجز جديد فوراً. وتصل التذكيرات للمرضى قبل الموعد، مما يقلل الغياب."] },
  { icon: "star", en: ["Google review requests", "After a visit, one tap sends the patient your Google review link. More reviews help new patients find you."], ar: ["طلب تقييم على جوجل", "بعد الزيارة، نقرة واحدة ترسل للمريض رابط تقييم جوجل. التقييمات الأكثر تساعد المرضى الجدد على إيجادكم."] },
  { icon: "chart", en: ["A simple dashboard and monthly report", "Today's bookings in one place, and a clear report each month: bookings, after-hours requests, reminders and more."], ar: ["لوحة بسيطة وتقرير شهري", "حجوزات اليوم في مكان واحد، وتقرير واضح كل شهر: الحجوزات والطلبات بعد الإغلاق والتذكيرات وغيرها."] },
];

const DAY: { en: string; ar: string }[] = [
  { en: "11 pm: a patient finds your site and books for tomorrow. Nobody on your team had to answer.", ar: "11 مساءً: مريض يجد موقعكم ويحجز لغد. لم يضطر أحد من فريقكم للرد." },
  { en: "Morning: you open the dashboard. The booking is there, with the patient's name and WhatsApp number.", ar: "صباحاً: تفتحون اللوحة وتجدون الحجز مع اسم المريض ورقم واتساب." },
  { en: "Before the visit: one tap sends a friendly reminder on WhatsApp.", ar: "قبل الزيارة: نقرة واحدة ترسل تذكيراً لطيفاً على واتساب." },
  { en: "After the visit: you mark it done, and one tap asks for a Google review.", ar: "بعد الزيارة: تسجلونها مكتملة، ونقرة واحدة تطلب تقييماً على جوجل." },
  { en: "End of month: you get a clear report to see what the system did.", ar: "نهاية الشهر: تصلكم تقرير واضح بما قام به النظام." },
];

const NEED: { en: string; ar: string }[] = [
  { en: "Your logo and clinic photos (optional)", ar: "شعار العيادة وصور (اختياري)" },
  { en: "Your real treatments, prices and opening hours", ar: "العلاجات والأسعار وساعات العمل الحقيقية" },
  { en: "Your WhatsApp number for patients", ar: "رقم واتساب الخاص بالمرضى" },
  { en: "Your Google review link", ar: "رابط تقييم جوجل الخاص بكم" },
  { en: "Who should see the bookings (one password)", ar: "من سيرى الحجوزات (كلمة مرور واحدة)" },
];

export default function Page() {
  if (!CLINIC.demo) notFound(); // this page is the sales guide for the demo, not part of a clinic's real site
  return (
    <>
      <PageHeader
        eyebrow={<T en={`For ${CLINIC.name}`} ar={`لـ${CLINIC.nameAr}`} />}
        title={<T en="Fewer missed calls. A fuller calendar." ar="مكالمات فائتة أقل. جدول مواعيد أكثر امتلاءً." />}
        desc={<T en="This is a short guide to what you get, how it works, and what happens next. Everything you see in this demo is already working." ar="هذا دليل قصير لما ستحصلون عليه وكيف يعمل وما الخطوة التالية. كل ما تشاهدونه في هذا العرض يعمل فعلاً." />}
      />

      <section className="px-5 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <Reveal><h2 className="ph-h2"><T en="What you get" ar="ماذا ستحصلون عليه" /></h2></Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GET.map((g, i) => (
              <Reveal key={g.en[0]} delay={(i % 3) * 70}>
                <div className="ph-lift h-full rounded-3xl border border-[var(--line)] bg-gradient-to-b from-white to-[var(--bg)] p-6">
                  <span className="ph-grad grid h-12 w-12 place-items-center rounded-2xl text-white"><Icon name={g.icon} className="h-6 w-6" /></span>
                  <h3 className="mt-4 text-lg font-bold"><T en={g.en[0]} ar={g.ar[0]} /></h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--ink)]/65"><T en={g.en[1]} ar={g.ar[1]} /></p>
                </div>
              </Reveal>
            ))}
            <Reveal delay={140}>
              <div className="ph-grad flex h-full flex-col justify-center rounded-3xl p-6 text-white">
                <p className="text-lg font-bold"><T en="Try it yourself" ar="جرّبوه بأنفسكم" /></p>
                <div className="mt-4 flex flex-col gap-2.5">
                  <Link href={`${BASE}/book`} className="ph-btn ph-btn-light !min-h-11 text-sm"><Icon name="calendar" className="h-4 w-4" /><T en="Book an appointment" ar="احجز موعداً" /></Link>
                  <Link href={`${BASE}/dashboard`} className="ph-btn ph-btn-light !min-h-11 text-sm"><Icon name="chart" className="h-4 w-4" /><T en="Open the dashboard" ar="افتح اللوحة" /></Link>
                  <Link href={`${BASE}/report`} className="ph-btn ph-btn-light !min-h-11 text-sm"><Icon name="chart" className="h-4 w-4" /><T en="See a monthly report" ar="شاهد تقريراً شهرياً" /></Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-[var(--deep)] px-5 py-12 text-white sm:px-6 sm:py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-2xl font-extrabold sm:text-3xl [.ph-ar_&]:leading-[1.4]"><T en="A normal day with the system" ar="يوم عادي مع النظام" /></h2>
          <ol className="mt-8 space-y-4">
            {DAY.map((d, i) => (
              <li key={i} className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5">
                <span className="ph-grad grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-extrabold">{i + 1}</span>
                <p className="text-[15px] leading-relaxed text-white/85 sm:text-base"><T en={d.en} ar={d.ar} /></p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
            <h2 className="text-xl font-extrabold"><T en="Demo now, real after you say yes" ar="عرض تجريبي الآن، وحقيقي بعد موافقتكم" /></h2>
            <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed">
              <li><b><T en="In this demo:" ar="في هذا العرض:" /></b> <T en="treatments, prices and hours are samples. Your own test bookings are private to you." ar="العلاجات والأسعار والمواعيد نموذجية. حجوزاتكم التجريبية خاصة بكم." /></li>
              <li><b><T en="In your real version:" ar="في نسختكم الحقيقية:" /></b> <T en="your real prices and hours, your logo, your WhatsApp number, your review link, and a private login so only your team sees the bookings." ar="أسعاركم وساعات عملكم الحقيقية وشعاركم ورقم واتساب ورابط التقييم، مع دخول خاص بحيث يرى فريقكم فقط الحجوزات." /></li>
              <li><T en="Patient details (name, phone, optional email) are kept only to run the bookings, and are visible only to you." ar="بيانات المريض (الاسم والهاتف والبريد الاختياري) تُحفظ فقط لتشغيل الحجوزات ولا يراها إلا أنتم." /></li>
            </ul>
          </div>
          <div className="rounded-3xl border border-[var(--line)] bg-white p-6 sm:p-8">
            <h2 className="text-xl font-extrabold"><T en="What we need from you" ar="ما نحتاجه منكم" /></h2>
            <ul className="mt-4 space-y-2.5">
              {NEED.map((n) => (
                <li key={n.en} className="flex gap-3 text-[15px]"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--tint)] text-[var(--brand-d)]"><Icon name="check" className="h-3 w-3" /></span><T en={n.en} ar={n.ar} /></li>
              ))}
            </ul>
            <p className="mt-5 rounded-2xl bg-[var(--tint)] p-4 text-sm font-semibold text-[var(--brand-d)]"><T en="Ready in about 3 to 5 working days after we receive these." ar="جاهز خلال 3 إلى 5 أيام عمل بعد استلام هذه المعلومات." /></p>
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-6 sm:pb-24">
        <div className="mx-auto max-w-6xl rounded-[2rem] border border-[var(--line)] bg-gradient-to-br from-white to-[var(--tint)] p-6 sm:p-10">
          <h2 className="text-2xl font-extrabold sm:text-3xl [.ph-ar_&]:leading-[1.4]"><T en="Simple price" ar="سعر بسيط" /></h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 shadow-[0_18px_40px_-30px_rgba(8,120,70,.6)] ring-1 ring-[var(--line)]">
              <p className="text-sm font-bold text-[var(--brand-d)]"><T en="One time" ar="مرة واحدة" /></p>
              <p className="mt-1 text-4xl font-extrabold">OMR 150</p>
              <p className="mt-2 text-[15px] text-[var(--ink)]/65"><T en="Setup of your website, booking, assistant and dashboard with your own details." ar="إعداد موقعكم والحجز والمساعد واللوحة ببياناتكم الخاصة." /></p>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-[0_18px_40px_-30px_rgba(8,120,70,.6)] ring-1 ring-[var(--line)]">
              <p className="text-sm font-bold text-[var(--brand-d)]"><T en="Every month" ar="كل شهر" /></p>
              <p className="mt-1 text-4xl font-extrabold">OMR 20</p>
              <p className="mt-2 text-[15px] text-[var(--ink)]/65"><T en="Hosting, database, support, small changes, and your monthly report." ar="الاستضافة وقاعدة البيانات والدعم والتعديلات الصغيرة وتقريركم الشهري." /></p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-[var(--ink)]/70">
            <T en="Optional later: automatic WhatsApp reminders. WhatsApp's official service has its own fees, so we tell you the exact cost first and turn it on only if you agree. No surprise charges." ar="اختياري لاحقاً: تذكيرات واتساب تلقائية. لخدمة واتساب الرسمية رسومها الخاصة، لذلك نخبركم بالتكلفة بالتحديد أولاً ولا نفعّلها إلا بموافقتكم. لا رسوم مفاجئة." />
          </p>
        </div>
      </section>
    </>
  );
}
