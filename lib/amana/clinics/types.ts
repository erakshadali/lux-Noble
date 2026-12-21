// Everything that changes from one clinic to the next. A new clinic = one file like amana.ts (made by scripts/new-clinic.mjs).
export type L = { en: string; ar: string };
export type HoursByDay = Record<"sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat", [string, string][]>; // "09:00" - "13:00", empty array = closed

export type ClinicConfig = {
  slug: string; // used in file names and the NEXT_PUBLIC_CLINIC setting
  refPrefix: string; // 3 capital letters at the start of booking references, e.g. "AMD" gives AMD-7K2P
  name: L; // shown in the header, messages and page titles
  legal: string; // registered company name (footer)
  phone: string; // as people read it, e.g. "+968 9520 0180"
  whatsapp: string; // digits only with country code, e.g. "96895200180"
  phoneHint: string; // placeholder in the booking form, e.g. "+968 9X XXX XXX"
  city: L;
  timezone: string; // IANA name, e.g. "Asia/Muscat"
  locale: string; // for dates, e.g. "ar-OM-u-ca-gregory-nu-latn" (Arabic) - English always uses en-GB
  currency: L; // e.g. { en: "OMR", ar: "ر.ع" }
  rating: number; // Google rating
  reviews: number; // number of Google reviews
  mapsUrl: string; // Google Maps link
  reviewUrl: string; // Google "write a review" link: https://search.google.com/local/writereview?placeid=...
  hours: HoursByDay;
  // Treatments this clinic offers, with its real starting price (in the currency above) and visit length. Leave out what it does not offer.
  treatments: Record<string, { from: number; mins?: number }>;
  // true = labelled demo (banner, "samples" notices, search engines blocked). false = the clinic's real, public site.
  demo: boolean;
  // true = the site lives at the domain root (domain.com/book). false = under /amana-dental (the shared demo site).
  root: boolean;
};
