// Amana Dental demo: clinic facts, sample treatments and opening hours, plus date helpers.
// Only the name, phone, city and Google rating are real. Everything else is SAMPLE content
// that the clinic confirms before launch (the site says so on every page).

import { ACTIVE } from "./clinics";

export type Lang = "en" | "ar";
export type L = { en: string; ar: string };

// All clinic facts come from lib/amana/clinics/<slug>.ts (see ClinicConfig). Nothing clinic-specific is written below.
export const BASE = ACTIVE.root ? "" : "/amana-dental";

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

export type IconName = "tooth" | "sparkle" | "filling" | "root" | "braces" | "implant" | "kids" | "bolt";

export type Treatment = {
  id: string;
  icon: IconName;
  name: L;
  desc: L;
  from: number; // sample price in OMR
  mins: number;
  keys: RegExp;
};

const ALL_TREATMENTS: Treatment[] = [
  {
    id: "checkup",
    icon: "tooth",
    name: { en: "Check-up & cleaning", ar: "فحص وتنظيف الأسنان" },
    desc: {
      en: "A full exam, scaling and polishing to keep your teeth and gums healthy.",
      ar: "فحص شامل مع إزالة الجير والتلميع للحفاظ على صحة الأسنان واللثة.",
    },
    from: 15,
    mins: 30,
    keys: /(check.?up|exam|clean|scal|polish|فحص|تنظيف|تلميع|جير)/i,
  },
  {
    id: "whitening",
    icon: "sparkle",
    name: { en: "Teeth whitening", ar: "تبييض الأسنان" },
    desc: {
      en: "Safe in-clinic whitening for a visibly brighter smile.",
      ar: "تبييض آمن داخل العيادة لابتسامة أكثر إشراقاً.",
    },
    from: 60,
    mins: 60,
    keys: /(whiten|bleach|bright|تبييض|تبيض)/i,
  },
  {
    id: "fillings",
    icon: "filling",
    name: { en: "Fillings & bonding", ar: "الحشوات والتجميل" },
    desc: {
      en: "Tooth-coloured fillings that repair cavities and blend in naturally.",
      ar: "حشوات بلون الأسنان تعالج التسوس وتبدو طبيعية تماماً.",
    },
    from: 15,
    mins: 45,
    keys: /(filling|cavit|decay|bonding|حشو|حشوة|تسوس)/i,
  },
  {
    id: "rootcanal",
    icon: "root",
    name: { en: "Root canal treatment", ar: "علاج العصب" },
    desc: {
      en: "Gentle treatment to save an infected tooth and stop the pain.",
      ar: "علاج لطيف لإنقاذ السن المصاب وإيقاف الألم.",
    },
    from: 70,
    mins: 60,
    keys: /(root|canal|nerve|عصب|جذور)/i,
  },
  {
    id: "braces",
    icon: "braces",
    name: { en: "Braces & aligners", ar: "التقويم والمصففات الشفافة" },
    desc: {
      en: "Straighter teeth with braces or clear aligners, planned with you.",
      ar: "أسنان أكثر انتظاماً بالتقويم التقليدي أو الشفاف حسب خطتك.",
    },
    from: 450,
    mins: 45,
    keys: /(brace|aligner|invisalign|ortho|straighten|تقويم|مصفف)/i,
  },
  {
    id: "implants",
    icon: "implant",
    name: { en: "Dental implants", ar: "زراعة الأسنان" },
    desc: {
      en: "A permanent, natural-looking replacement for missing teeth.",
      ar: "بديل دائم بمظهر طبيعي للأسنان المفقودة.",
    },
    from: 350,
    mins: 60,
    keys: /(implant|missing tooth|missing teeth|زراعة|زرع)/i,
  },
  {
    id: "kids",
    icon: "kids",
    name: { en: "Kids dentistry", ar: "أسنان الأطفال" },
    desc: {
      en: "A calm, friendly first visit and preventive care for children.",
      ar: "زيارة أولى هادئة ورعاية وقائية للأطفال.",
    },
    from: 10,
    mins: 30,
    keys: /(kid|child|baby|pediatric|paediatric|أطفال|اطفال|طفل)/i,
  },
  {
    id: "emergency",
    icon: "bolt",
    name: { en: "Emergency & toothache", ar: "الطوارئ وألم الأسنان" },
    desc: {
      en: "Same-day help for pain, swelling or a broken tooth, when slots allow.",
      ar: "مساعدة في نفس اليوم للألم أو التورم أو كسر السن، حسب التوفر.",
    },
    from: 10,
    mins: 30,
    keys: /(emerg|toothache|pain|swell|bleed|broken|urgent|طوارئ|ألم|الم|وجع|تورم|نزيف|كسر)/i,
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
  checkup: {
    expect: [
      { en: "A gentle exam of your teeth, gums and bite", ar: "فحص لطيف للأسنان واللثة والإطباق" },
      { en: "Scaling and polishing to remove plaque and stains", ar: "إزالة الجير والتلميع لإزالة البلاك والبقع" },
      { en: "Simple advice to keep your smile healthy at home", ar: "نصائح بسيطة للحفاظ على صحة ابتسامتك في المنزل" },
    ],
    q: { en: "How often should I come?", ar: "كم مرة يجب أن أزور العيادة؟" },
    a: { en: "Most people benefit from a check-up and cleaning every six months. Your dentist will advise what suits you.", ar: "يستفيد معظم الناس من فحص وتنظيف كل ستة أشهر. وسينصحك طبيبك بما يناسبك." },
  },
  whitening: {
    expect: [
      { en: "A quick check that whitening is right for your teeth", ar: "فحص سريع للتأكد من ملاءمة التبييض لأسنانك" },
      { en: "Protection for your gums, then the whitening gel", ar: "حماية اللثة ثم تطبيق جل التبييض" },
      { en: "A brighter smile in about an hour", ar: "ابتسامة أكثر إشراقاً خلال ساعة تقريباً" },
    ],
    q: { en: "Is whitening safe?", ar: "هل التبييض آمن؟" },
    a: { en: "When done by a dentist after an exam, it is considered safe. Some people feel temporary sensitivity.", ar: "عند إجرائه لدى طبيب بعد الفحص يُعد آمناً. قد يشعر بعض الناس بحساسية مؤقتة." },
  },
  fillings: {
    expect: [
      { en: "Numbing so you feel comfortable", ar: "تخدير ليكون الإجراء مريحاً" },
      { en: "Removal of decay and a tooth-coloured filling", ar: "إزالة التسوس وحشوة بلون السن" },
      { en: "Shaping and polishing so it feels natural", ar: "تشكيل وتلميع ليبدو طبيعياً" },
    ],
    q: { en: "Will it hurt?", ar: "هل سيؤلم؟" },
    a: { en: "Local anaesthetic keeps the treatment comfortable. You may feel mild tenderness afterwards.", ar: "التخدير الموضعي يجعل العلاج مريحاً. وقد تشعر بحساسية بسيطة بعده." },
  },
  rootcanal: {
    expect: [
      { en: "An X-ray and numbing to start", ar: "أشعة وتخدير في البداية" },
      { en: "Cleaning the infected nerve space inside the tooth", ar: "تنظيف مساحة العصب المصاب داخل السن" },
      { en: "Sealing the tooth, usually followed by a crown", ar: "إغلاق السن وغالباً تركيب تاج بعد ذلك" },
    ],
    q: { en: "Is a root canal painful?", ar: "هل علاج العصب مؤلم؟" },
    a: { en: "It is done under local anaesthetic and usually relieves the pain you came in with.", ar: "يُجرى تحت التخدير الموضعي وغالباً يخفف الألم الذي جئت بسببه." },
  },
  braces: {
    expect: [
      { en: "A consultation with photos and scans of your teeth", ar: "استشارة مع صور ومسح لأسنانك" },
      { en: "A treatment plan and timeline explained clearly", ar: "خطة علاج وجدول زمني موضحان بوضوح" },
      { en: "Regular visits to check progress", ar: "زيارات منتظمة لمتابعة التقدم" },
    ],
    q: { en: "How long does treatment take?", ar: "كم تستغرق مدة العلاج؟" },
    a: { en: "It depends on your case, often between 6 and 24 months. Your dentist gives you a clear estimate.", ar: "يعتمد على حالتك، وغالباً بين 6 و24 شهراً. وسيعطيك طبيبك تقديراً واضحاً." },
  },
  implants: {
    expect: [
      { en: "A scan to check bone and plan the implant", ar: "مسح للتحقق من العظم وتخطيط الزرعة" },
      { en: "Placing the implant, then time to heal", ar: "وضع الزرعة ثم فترة للشفاء" },
      { en: "A natural-looking crown fitted on top", ar: "تركيب تاج بمظهر طبيعي فوقها" },
    ],
    q: { en: "Am I suitable for an implant?", ar: "هل أنا مناسب للزراعة؟" },
    a: { en: "Most healthy adults are. A consultation and scan confirm it for you.", ar: "معظم البالغين الأصحاء مناسبون. والاستشارة والمسح يؤكدان ذلك لك." },
  },
  kids: {
    expect: [
      { en: "A calm, friendly first visit with no rush", ar: "زيارة أولى هادئة ولطيفة دون استعجال" },
      { en: "A gentle check and a fun lesson on brushing", ar: "فحص لطيف ودرس ممتع عن تنظيف الأسنان" },
      { en: "Fluoride and sealants to protect growing teeth", ar: "الفلورايد والسدادات لحماية الأسنان النامية" },
    ],
    q: { en: "When should my child first visit?", ar: "متى يجب أن يزور طفلي العيادة لأول مرة؟" },
    a: { en: "Around the first birthday, or when the first tooth appears, is a good time.", ar: "حوالي عيد ميلاده الأول أو عند ظهور أول سن وقت مناسب." },
  },
  emergency: {
    expect: [
      { en: "We ask a few questions to understand how urgent it is", ar: "نطرح بعض الأسئلة لفهم مدى الاستعجال" },
      { en: "The earliest available slot, often the same day", ar: "أقرب موعد متاح، وغالباً في نفس اليوم" },
      { en: "Pain relief first, then a clear plan", ar: "تخفيف الألم أولاً ثم خطة واضحة" },
    ],
    q: { en: "What counts as an emergency?", ar: "ما الذي يُعد حالة طارئة؟" },
    a: { en: "Severe pain, swelling, bleeding or a broken or knocked-out tooth. For swelling that affects breathing, go to the nearest emergency room.", ar: "ألم شديد أو تورم أو نزيف أو سن مكسور أو مخلوع. وللتورم الذي يؤثر على التنفس توجه لأقرب طوارئ." },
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
