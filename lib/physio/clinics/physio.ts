import type { ClinicConfig } from "./types";

const DAY: [string, string][] = [["08:00", "13:00"], ["15:00", "20:00"]];

// Motion Physio (demo, made-up clinic). Everything here is a SAMPLE until a real clinic confirms its own details.
export const physio: ClinicConfig = {
  slug: "physio",
  refPrefix: "PHY",
  name: { en: "Motion Physio", ar: "موشن للعلاج الطبيعي" },
  legal: "Motion Physiotherapy & Rehab Centre",
  phone: "+968 9000 0000",
  whatsapp: "96890000000",
  phoneHint: "+968 9X XXX XXX",
  city: { en: "Muscat, Oman", ar: "مسقط، سلطنة عمان" },
  timezone: "Asia/Muscat",
  locale: "ar-OM-u-ca-gregory-nu-latn",
  currency: { en: "OMR", ar: "ر.ع" },
  rating: 4.8,
  reviews: 126,
  mapsUrl: "https://www.google.com/maps",
  reviewUrl: "https://www.google.com/maps",
  hours: { sun: DAY, mon: DAY, tue: DAY, wed: DAY, thu: DAY, fri: [], sat: [["09:00", "14:00"]] },
  treatments: {
    assessment: { from: 15, mins: 45 },
    back: { from: 20, mins: 45 },
    neck: { from: 20, mins: 45 },
    sports: { from: 25, mins: 60 },
    postop: { from: 25, mins: 60 },
    manual: { from: 20, mins: 45 },
    neuro: { from: 30, mins: 60 },
    kids: { from: 20, mins: 45 },
  },
  demo: true,
  root: false,
};
