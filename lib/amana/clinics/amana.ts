import type { ClinicConfig } from "./types";

const SPLIT: [string, string][] = [["09:00", "13:00"], ["16:00", "20:00"]];

// Amana Dental (Muscat). Name, phone, city and Google rating are real; hours, prices and treatments are samples until the clinic confirms them.
export const amana: ClinicConfig = {
  slug: "amana",
  refPrefix: "AMD",
  name: { en: "Amana Dental", ar: "عيادة أمانة" },
  legal: "Amana Modern Medical Centre LLC",
  phone: "+968 9520 0180",
  whatsapp: "96895200180",
  phoneHint: "+968 9X XXX XXX",
  city: { en: "Muscat, Oman", ar: "مسقط، سلطنة عمان" },
  timezone: "Asia/Muscat",
  locale: "ar-OM-u-ca-gregory-nu-latn",
  currency: { en: "OMR", ar: "ر.ع" },
  rating: 4.6,
  reviews: 19,
  mapsUrl: "https://www.google.com/maps?cid=10418870952527076770",
  reviewUrl: "https://www.google.com/maps?cid=10418870952527076770",
  hours: { sun: SPLIT, mon: SPLIT, tue: SPLIT, wed: SPLIT, thu: SPLIT, fri: [], sat: SPLIT },
  treatments: {
    checkup: { from: 15, mins: 30 },
    whitening: { from: 60, mins: 60 },
    fillings: { from: 15, mins: 45 },
    rootcanal: { from: 70, mins: 60 },
    braces: { from: 450, mins: 45 },
    implants: { from: 350, mins: 60 },
    kids: { from: 10, mins: 30 },
    emergency: { from: 10, mins: 30 },
  },
  demo: true,
  root: false,
};
