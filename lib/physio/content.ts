// Motion Physio demo: clinic facts, sample treatments and opening hours, plus date helpers.
// Only the name, phone, city and Google rating are real. Everything else is SAMPLE content
// that the clinic confirms before launch (the site says so on every page).

import { ACTIVE } from "./clinics";

export type Lang = "en" | "ar";
export type L = { en: string; ar: string };

// All clinic facts come from lib/physio/clinics/<slug>.ts (see ClinicConfig). Nothing clinic-specific is written below.
export const BASE = ACTIVE.root ? "" : "/physio-demo";

export const CLINIC = {
  slug: ACTIVE.slug,
  refPrefix: ACTIVE.refPrefix,
  name: ACTIVE.name.en,
  nameAr: ACTIVE.name.ar,
  legal: ACTIVE.legal,
  phone: ACTIVE.phone,
  tel: `+${ACTIVE.whatsapp}`,
  wa: ACTIVE.whatsapp,
  phoneHint: ACTIVE.phoneHint,
  city: ACTIVE.city as L,
  tz: ACTIVE.timezone,
  rating: ACTIVE.rating,
  reviews: ACTIVE.reviews,
  maps: ACTIVE.mapsUrl,
  reviewUrl: ACTIVE.reviewUrl,
  demo: ACTIVE.demo,
};

// Short city name: "Muscat" from "Muscat, Oman".
export const cityShort = (lang: Lang) => CLINIC.city[lang].split(/[,،]/)[0].trim();

// "OMR 15" in English, "15 ر.ع" in Arabic, using the clinic's currency.
export const money = (n: number, lang: Lang) => (lang === "ar" ? `${n} ${ACTIVE.currency.ar}` : `${ACTIVE.currency.en} ${n}`);

export type IconName = "scan" | "spine" | "neck" | "run" | "recover" | "hands" | "brain" | "kids";

export type Treatment = {
  id: string;
  icon: IconName;
  name: L;
  desc: L;
  from: number; // sample starting price
  mins: number;
  keys: RegExp;
  area: string; // body area this treatment is most often chosen for (used by the "where does it hurt" picker)
};

const ALL_TREATMENTS: Treatment[] = [
  {
    id: "assessment", icon: "scan", area: "any",
    name: { en: "First assessment", ar: "التقييم الأول" },
    desc: { en: "A full movement and pain assessment, then a clear recovery plan with goals and a timeline.", ar: "تقييم شامل للحركة والألم ثم خطة تعافٍ واضحة بأهداف وجدول زمني." },
    from: 15, mins: 45,
    keys: /(assess|first visit|consult|not sure|evaluation|تقييم|استشارة|أول زيارة)/i,
  },
  {
    id: "back", icon: "spine", area: "back",
    name: { en: "Back & spine pain", ar: "آلام الظهر والعمود الفقري" },
    desc: { en: "Relief for lower-back pain, sciatica and stiff spines, with exercises you can keep doing at home.", ar: "تخفيف آلام أسفل الظهر وعرق النسا وتيبّس العمود الفقري مع تمارين تكملها في المنزل." },
    from: 20, mins: 45,
    keys: /(back|spine|spinal|sciatica|disc|lumbar|slipped|ظهر|عمود|عرق النسا|ديسك|فقرات)/i,
  },
  {
    id: "neck", icon: "neck", area: "neck",
    name: { en: "Neck & shoulder pain", ar: "آلام الرقبة والكتف" },
    desc: { en: "For desk-job neck pain, headaches from tension, frozen or painful shoulders.", ar: "لآلام الرقبة من العمل المكتبي وصداع التوتر وتيبّس الكتف وألمه." },
    from: 20, mins: 45,
    keys: /(neck|shoulder|headache|frozen|posture|رقبة|كتف|صداع|وضعية)/i,
  },
  {
    id: "sports", icon: "run", area: "knee",
    name: { en: "Sports injury & knee", ar: "إصابات الرياضة والركبة" },
    desc: { en: "Sprains, ligament and muscle injuries, knee and ankle problems, and a safe return to your sport.", ar: "الالتواءات وإصابات الأربطة والعضلات ومشاكل الركبة والكاحل والعودة الآمنة لرياضتك." },
    from: 25, mins: 60,
    keys: /(sport|knee|ankle|sprain|ligament|acl|muscle|strain|football|gym|run|رياضة|ركبة|كاحل|التواء|رباط|عضل|شد)/i,
  },
  {
    id: "postop", icon: "recover", area: "post",
    name: { en: "After surgery or fracture", ar: "ما بعد الجراحة أو الكسر" },
    desc: { en: "Step-by-step rehab after an operation, a cast or a fracture, to get strength and movement back.", ar: "تأهيل تدريجي بعد العملية أو الجبيرة أو الكسر لاستعادة القوة والحركة." },
    from: 25, mins: 60,
    keys: /(surgery|operation|post.?op|fracture|cast|replacement|rehab|عملية|جراحة|كسر|جبيرة|تأهيل)/i,
  },
  {
    id: "manual", icon: "hands", area: "any",
    name: { en: "Manual therapy & massage", ar: "العلاج اليدوي والتدليك" },
    desc: { en: "Hands-on treatment, deep-tissue work and mobilisation for tight muscles and stiff joints.", ar: "علاج يدوي وتدليك عميق وتحريك للمفاصل للعضلات المشدودة والمفاصل المتيبسة." },
    from: 20, mins: 45,
    keys: /(manual|massage|deep tissue|mobili|trigger|cupping|tight|تدليك|مساج|يدوي|شد عضلي)/i,
  },
  {
    id: "neuro", icon: "brain", area: "neuro",
    name: { en: "Stroke & nerve rehab", ar: "تأهيل السكتة والأعصاب" },
    desc: { en: "Balance, walking and strength training after a stroke, nerve injury or other neurological condition.", ar: "تدريب التوازن والمشي والقوة بعد السكتة أو إصابة الأعصاب أو الحالات العصبية." },
    from: 30, mins: 60,
    keys: /(stroke|nerve|neuro|paralys|parkinson|balance|walking|سكتة|أعصاب|عصبي|شلل|توازن)/i,
  },
  {
    id: "kids", icon: "kids", area: "kids",
    name: { en: "Kids physiotherapy", ar: "العلاج الطبيعي للأطفال" },
    desc: { en: "Gentle, playful support for development delays, posture and childhood sports injuries.", ar: "دعم لطيف وممتع لتأخر النمو والوضعية وإصابات الأطفال الرياضية." },
    from: 20, mins: 45,
    keys: /(kid|child|baby|pediatric|paediatric|growth|development|أطفال|اطفال|طفل|نمو)/i,
  },
];

// Only the treatments this clinic offers, at its own prices and visit lengths.
export const TREATMENTS: Treatment[] = ALL_TREATMENTS.filter((t) => ACTIVE.treatments[t.id]).map((t) => ({ ...t, from: ACTIVE.treatments[t.id].from, mins: ACTIVE.treatments[t.id].mins ?? t.mins }));

export const treatmentById = (id: string) => TREATMENTS.find((t) => t.id === id);

// Opening hours as minutes from midnight. 0 = Sunday ... 6 = Saturday.
const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + (m || 0); };
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
export const HOURS: Record<number, [number, number][]> = Object.fromEntries(DAYS.map((d, i) => [i, ACTIVE.hours[d].map(([a, b]) => [toMin(a), toMin(b)] as [number, number])]));
// Display order in the hours table: Saturday first.
export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];

const loc = (lang: Lang) => (lang === "ar" ? ACTIVE.locale : "en-GB");

export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const fmtDay = (d: Date, lang: Lang) =>
  new Intl.DateTimeFormat(loc(lang), { weekday: "short", day: "numeric", month: "short" }).format(d);

export const fmtDayLong = (d: Date, lang: Lang) =>
  new Intl.DateTimeFormat(loc(lang), { weekday: "long", day: "numeric", month: "long" }).format(d);

export const fmtWeekday = (dayIndex: number, lang: Lang) =>
  // 2024-01-07 was a Sunday, so day index 0..6 maps to Jan 7..13.
  new Intl.DateTimeFormat(loc(lang), { weekday: "long" }).format(new Date(2024, 0, 7 + dayIndex));

export const fmtMinutes = (mins: number, lang: Lang) =>
  new Intl.DateTimeFormat(loc(lang), { hour: "numeric", minute: "2-digit", hour12: true }).format(
    new Date(2000, 0, 1, Math.floor(mins / 60), mins % 60),
  );

export const fmtTime = (hhmm: string, lang: Lang) => {
  const [h, m] = hhmm.split(":").map(Number);
  return fmtMinutes(h * 60 + m, lang);
};

export const hoursText = (dayIndex: number, lang: Lang) => {
  const r = HOURS[dayIndex];
  if (!r.length) return lang === "ar" ? "مغلق" : "Closed";
  return r.map(([s, e]) => `${fmtMinutes(s, lang)} – ${fmtMinutes(e, lang)}`).join("  ·  ");
};

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
// Makes the calendar look lived-in: about a quarter of slots are already "taken".
// In a real clinic (shared database in clinic mode) the calendar shows only real bookings.
let realCalendar = false;
export const setRealCalendar = (v: boolean) => { realCalendar = v; };
const pseudoTaken = (iso: string, t: string) => !realCalendar && hash(iso + t) % 100 < 26;

export function slotsFor(day: Date, now: Date, taken: Set<string>): string[] {
  const iso = isoDay(day);
  const out: string[] = [];
  for (const [s, e] of HOURS[day.getDay()]) {
    for (let m = s; m + 30 <= e; m += 30) {
      const t = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
      const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(m / 60), m % 60);
      if (at.getTime() < now.getTime() + 45 * 60000) continue;
      if (taken.has(`${iso}|${t}`) || pseudoTaken(iso, t)) continue;
      out.push(t);
    }
  }
  return out;
}

export function nextOpenDays(from: Date, n: number): Date[] {
  const out: Date[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i < 30 && out.length < n; i++) {
    if (HOURS[d.getDay()].length && slotsFor(d, from, new Set()).length) out.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export function statusNow(now: Date): { open: boolean } {
  const mins = now.getHours() * 60 + now.getMinutes();
  return { open: HOURS[now.getDay()].some(([s, e]) => mins >= s && mins < e) };
}

export const waLink = (text: string) => `https://wa.me/${CLINIC.wa}?text=${encodeURIComponent(text)}`;

// Sample "what to expect" content for each treatment page. The clinic confirms the real details.
export const DETAILS: Record<string, { expect: L[]; q: L; a: L }> = {
  assessment: {
    expect: [
      { en: "We listen first: where it hurts, since when, and what you want to get back to", ar: "نستمع أولاً: مكان الألم ومنذ متى وما الذي تريد العودة إليه" },
      { en: "Movement, strength and posture tests so we find the real cause", ar: "اختبارات الحركة والقوة والوضعية لنصل إلى السبب الحقيقي" },
      { en: "A written plan: how many visits, which exercises, what progress to expect", ar: "خطة مكتوبة: عدد الزيارات والتمارين والتقدم المتوقع" },
    ],
    q: { en: "Do I need a doctor's referral?", ar: "هل أحتاج إلى تحويل من طبيب؟" },
    a: { en: "Usually not for a first assessment. If you have had surgery or a fracture, bring your reports. Your therapist will tell you if you need a scan or a doctor first.", ar: "عادةً لا في التقييم الأول. وإذا أجريت جراحة أو لديك كسر فأحضر تقاريرك. وسيخبرك المعالج إن كنت بحاجة إلى أشعة أو طبيب أولاً." },
  },
  back: {
    expect: [
      { en: "A check of your spine, hips and nerves to find what is causing the pain", ar: "فحص العمود الفقري والوركين والأعصاب لمعرفة سبب الألم" },
      { en: "Hands-on treatment and gentle movement to ease pain quickly", ar: "علاج يدوي وحركة لطيفة لتخفيف الألم بسرعة" },
      { en: "A short home exercise plan so it does not come back", ar: "خطة تمارين منزلية قصيرة حتى لا يعود الألم" },
    ],
    q: { en: "How many sessions will I need?", ar: "كم جلسة سأحتاج؟" },
    a: { en: "Many people feel better within 3 to 6 sessions. Your therapist gives you an honest estimate after the first visit.", ar: "يشعر كثيرون بالتحسن خلال 3 إلى 6 جلسات. وسيعطيك المعالج تقديراً صادقاً بعد الزيارة الأولى." },
  },
  neck: {
    expect: [
      { en: "A look at your posture, desk set-up and shoulder movement", ar: "فحص وضعيتك وإعداد مكتبك وحركة الكتف" },
      { en: "Treatment to release tight muscles and stiff joints", ar: "علاج لإرخاء العضلات المشدودة والمفاصل المتيبسة" },
      { en: "Simple stretches you can do at your desk", ar: "تمارين إطالة بسيطة يمكنك أداؤها على مكتبك" },
    ],
    q: { en: "Can physio help my tension headaches?", ar: "هل يساعد العلاج الطبيعي في صداع التوتر؟" },
    a: { en: "Often yes, when the headaches come from a stiff neck or poor posture. Your therapist will check that first.", ar: "غالباً نعم عندما يكون الصداع من تيبّس الرقبة أو سوء الوضعية. وسيفحص المعالج ذلك أولاً." },
  },
  sports: {
    expect: [
      { en: "An exact diagnosis of the injured muscle, ligament or joint", ar: "تشخيص دقيق للعضلة أو الرباط أو المفصل المصاب" },
      { en: "Treatment and strengthening that fits your sport", ar: "علاج وتقوية تناسب رياضتك" },
      { en: "A step-by-step return-to-play plan, so you do not get hurt again", ar: "خطة عودة تدريجية للملعب حتى لا تصاب مجدداً" },
    ],
    q: { en: "Can I keep training while I recover?", ar: "هل أستطيع الاستمرار في التدريب أثناء التعافي؟" },
    a: { en: "Usually yes, with changes. We tell you what is safe so you stay fit without making the injury worse.", ar: "غالباً نعم مع بعض التعديلات. سنخبرك بما هو آمن لتبقى لائقاً دون تفاقم الإصابة." },
  },
  postop: {
    expect: [
      { en: "We read your surgeon's notes and agree safe limits", ar: "نراجع ملاحظات الجراح ونتفق على الحدود الآمنة" },
      { en: "Early gentle movement to reduce stiffness and swelling", ar: "حركة لطيفة مبكرة لتقليل التيبّس والتورم" },
      { en: "Progressive strengthening until you are back to normal life", ar: "تقوية تدريجية حتى تعود لحياتك الطبيعية" },
    ],
    q: { en: "When should I start after surgery?", ar: "متى أبدأ بعد الجراحة؟" },
    a: { en: "It depends on the operation. Your surgeon decides the start date, and we follow their plan closely.", ar: "يعتمد على العملية. الجراح يحدد موعد البدء ونتبع خطته بدقة." },
  },
  manual: {
    expect: [
      { en: "A quick check so the treatment suits you", ar: "فحص سريع ليناسبك العلاج" },
      { en: "Hands-on work on tight muscles, knots and stiff joints", ar: "عمل يدوي على العضلات المشدودة والعقد والمفاصل المتيبسة" },
      { en: "Advice on how to keep the relief for longer", ar: "نصائح للحفاظ على التحسن لفترة أطول" },
    ],
    q: { en: "Will it hurt?", ar: "هل سيؤلم؟" },
    a: { en: "Deep work can feel intense for a moment, but you are always in control. Tell us and we change the pressure.", ar: "قد يكون العمل العميق قوياً للحظات لكنك دائماً المتحكم. أخبرنا وسنغير الضغط." },
  },
  neuro: {
    expect: [
      { en: "A careful check of balance, strength, walking and coordination", ar: "فحص دقيق للتوازن والقوة والمشي والتناسق" },
      { en: "Goal-based training, repeated and practical", ar: "تدريب قائم على الأهداف متكرر وعملي" },
      { en: "Support and guidance for your family on helping at home", ar: "دعم وإرشاد لأسرتك حول المساعدة في المنزل" },
    ],
    q: { en: "Is it too late to start?", ar: "هل فات الوقت للبدء؟" },
    a: { en: "Progress is possible at many stages. The earlier you start the better, but it is worth asking even if time has passed.", ar: "التقدم ممكن في مراحل كثيرة. وكلما بدأت مبكراً كان أفضل، لكن يستحق السؤال حتى لو مضى وقت." },
  },
  kids: {
    expect: [
      { en: "A playful assessment, never rushed, with a parent beside the child", ar: "تقييم ممتع دون استعجال وبوجود أحد الوالدين بجانب الطفل" },
      { en: "Games and exercises that build strength and balance", ar: "ألعاب وتمارين تبني القوة والتوازن" },
      { en: "A home plan that fits family life", ar: "خطة منزلية تناسب حياة الأسرة" },
    ],
    q: { en: "How do I know if my child needs physio?", ar: "كيف أعرف أن طفلي بحاجة إلى علاج طبيعي؟" },
    a: { en: "Late walking, toe-walking, a clumsy gait, or pain after sport are common reasons. If you are worried, an assessment gives you a clear answer.", ar: "تأخر المشي والمشي على الأصابع وعدم اتزان الخطوة أو الألم بعد الرياضة أسباب شائعة. وإذا كنت قلقاً فالتقييم يعطيك إجابة واضحة." },
  },
};

// Message texts used by dashboard one-tap WhatsApp, the daily email job and WhatsApp Cloud API.
type MsgBooking = { name: string; day: string; time: string; service: string; lang: Lang };
export function reminderText(b: MsgBooking): string {
  const svc = treatmentById(b.service)?.name[b.lang] ?? "";
  const when = `${fmtDay(parseDay(b.day), b.lang)} ${fmtTime(b.time, b.lang)}`;
  return b.lang === "ar"
    ? `مرحباً ${b.name}، تذكير بموعدك في ${CLINIC.name} (${svc}) ${when}. للتأكيد أو تغيير الموعد، ردّ على هذه الرسالة. شكراً لك!`
    : `Hello ${b.name}, a reminder of your appointment at ${CLINIC.name} (${svc}) on ${when}. Reply here to confirm or change it. Thank you!`;
}
export function reviewText(b: MsgBooking): string {
  return b.lang === "ar"
    ? `مرحباً ${b.name}، شكراً لزيارتك ${CLINIC.name}. إذا أعجبتك زيارتك، يسعدنا تقييمك على جوجل (دقيقة واحدة): ${CLINIC.reviewUrl}`
    : `Hello ${b.name}, thank you for visiting ${CLINIC.name}. If you were happy with your visit, a quick Google review would mean a lot to us (1 minute): ${CLINIC.reviewUrl}`;
}
