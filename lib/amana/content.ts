// Amana Dental demo: clinic facts, sample treatments and opening hours, plus date helpers.
// Only the name, phone, city and Google rating are real. Everything else is SAMPLE content
// that the clinic confirms before launch (the site says so on every page).

export type Lang = "en" | "ar";
export type L = { en: string; ar: string };

export const BASE = "/amana-dental";

export const CLINIC = {
  name: "Amana Dental",
  legal: "Amana Modern Medical Centre LLC",
  phone: "+968 9520 0180",
  tel: "+96895200180",
  wa: "96895200180",
  city: { en: "Muscat, Oman", ar: "مسقط، سلطنة عمان" } as L,
  rating: 4.6,
  reviews: 19,
  maps: "https://www.google.com/maps?cid=10418870952527076770",
};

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

export const TREATMENTS: Treatment[] = [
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

export const treatmentById = (id: string) => TREATMENTS.find((t) => t.id === id);

// Sample opening hours, minutes from midnight. 0 = Sunday ... 6 = Saturday. Friday closed.
const SPLIT: [number, number][] = [[9 * 60, 13 * 60], [16 * 60, 20 * 60]];
export const HOURS: Record<number, [number, number][]> = {
  0: SPLIT, 1: SPLIT, 2: SPLIT, 3: SPLIT, 4: SPLIT, 5: [], 6: SPLIT,
};
// Display order in the hours table: Saturday first.
export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];

const loc = (lang: Lang) => (lang === "ar" ? "ar-OM-u-ca-gregory-nu-latn" : "en-GB");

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
const pseudoTaken = (iso: string, t: string) => hash(iso + t) % 100 < 26;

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
