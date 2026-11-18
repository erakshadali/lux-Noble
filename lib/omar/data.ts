// Content for the Hair by Omar demo site. Everything below that is not the business name, phone, area or Facebook
// page is SAMPLE content (services, prices, reviews, photos, hours). The real list replaces it when the salon says yes.

export const BIZ = {
  slug: "hair-by-omar-dubai",
  base: "/hair-by-omar-dubai",
  name: "Hair by Omar",
  phone: "+971 55 923 9757",
  tel: "+971559239757",
  waDigits: "971559239757",
  area: "Dubai Marina",
  city: "Dubai",
  address: "Dubai Marina, Dubai",
  mapQuery: "Hair by Omar Dubai Marina Dubai",
  facebook: "https://www.facebook.com/326449081388473",
  // Opening hours are NOT confirmed yet. Booking times are requests; the salon confirms on WhatsApp.
  open: 10 * 60,
  close: 21 * 60,
};

// Prices in the list below are placeholders. Keep false until the salon gives its real price list.
export const SHOW_PRICES = false;

export type Service = { id: string; cat: string; name: string; desc: string; mins: number; price: number; from?: boolean; popular?: boolean };

export const CATEGORIES: { key: string; label: string; blurb: string }[] = [
  { key: "cut", label: "Cut & style", blurb: "Precision cuts and polished finishes." },
  { key: "colour", label: "Colour", blurb: "Rich, healthy colour made for you." },
  { key: "treat", label: "Treatments", blurb: "Repair, smooth and restore." },
  { key: "bridal", label: "Bridal & events", blurb: "Your look for the big day." },
];

const s = (id: string, cat: string, name: string, desc: string, mins: number, price: number, o: Partial<Service> = {}): Service => ({ id, cat, name, desc, mins, price, ...o });

export const SERVICES: Service[] = [
  s("sig", "cut", "Signature cut & finish", "Consultation, wash, precision cut and a polished blow-dry.", 75, 380, { popular: true }),
  s("blow", "cut", "Blow-dry & styling", "Sleek, volume, curls or waves for any occasion.", 45, 190, { popular: true }),
  s("fringe", "cut", "Fringe & trim", "A quick shape-up between full cuts.", 20, 90),
  s("event", "cut", "Event styling", "Hollywood waves, braids or an elegant updo.", 60, 320),
  s("root", "colour", "Root colour", "Seamless grey cover or root refresh.", 90, 420),
  s("full", "colour", "Full colour & gloss", "Rich, even colour finished with a gloss.", 120, 650),
  s("bal", "colour", "Balayage", "Hand-painted, soft sun-kissed colour.", 210, 1450, { from: true, popular: true }),
  s("blonde", "colour", "Blonde transformation", "Lift, tone and protect your hair.", 240, 1800, { from: true }),
  s("toner", "colour", "Toner & gloss refresh", "Cancel brassiness and bring back shine.", 45, 300),
  s("keratin", "treat", "Keratin smoothing", "Frizz-free, glossy hair for months.", 180, 1200, { from: true }),
  s("bond", "treat", "Bond repair treatment", "Rebuilds strength in damaged hair.", 45, 450),
  s("spa", "treat", "Hair spa & scalp ritual", "Deep mask, scalp massage and steam.", 60, 320, { popular: true }),
  s("deep", "treat", "Deep conditioning", "Moisture boost for dry, tired hair.", 30, 180),
  s("trial", "bridal", "Bridal hair trial", "Try your look before the day.", 90, 600),
  s("bride", "bridal", "Bridal hair", "Your full wedding look, on the day.", 150, 1800, { from: true }),
  s("updo", "bridal", "Party updo", "Elegant updo for dinners and events.", 60, 350),
  s("ext", "bridal", "Extensions consultation", "Find the right length and method. Free.", 30, 0),
];

export const byId = (id: string) => SERVICES.find((x) => x.id === id);

export const STYLISTS = [
  { id: "omar", name: "Omar", role: "Ask for Omar", note: "Your request goes to him" },
  { id: "any", name: "Any stylist", role: "Next available", note: "Fastest way to get your time" },
];

export const SLIDES: { src: string; word: string; script: string }[] = [
  { src: "/img/pro/hair/2.jpg", word: "Precision cuts", script: "Sharp, clean, you" },
  { src: "/img/pro/hair/6.jpg", word: "Vivid colour", script: "Bold or soft" },
  { src: "/img/pro/hair/8.jpg", word: "Bridal & events", script: "Your big day" },
  { src: "/img/pro/hair/3.jpg", word: "Smooth & shine", script: "Healthy hair" },
];

export const PHOTOS: { src: string; alt: string; tag: string }[] = [
  { src: "/img/pro/hair/1.jpg", alt: "Soft golden waves", tag: "Colour" },
  { src: "/img/pro/hair/2.jpg", alt: "Precision cut in progress", tag: "Cut" },
  { src: "/img/pro/hair/3.jpg", alt: "Smooth, glossy dark hair", tag: "Styling" },
  { src: "/img/pro/hair/4.jpg", alt: "Blow-dry finish", tag: "Styling" },
  { src: "/img/pro/hair/5.jpg", alt: "Long blonde layers", tag: "Colour" },
  { src: "/img/pro/hair/6.jpg", alt: "Copper red colour", tag: "Colour" },
  { src: "/img/pro/hair/7.jpg", alt: "Rollers for volume", tag: "Styling" },
  { src: "/img/pro/hair/8.jpg", alt: "Loose bridal-style waves", tag: "Bridal" },
];

export const FAQ: [string, string][] = [
  ["How do I book?", "Choose your services, pick a day and time, add your details and send the request on WhatsApp. The salon replies to confirm."],
  ["Is my booking confirmed straight away?", "Your request goes to the salon on WhatsApp. Your time is confirmed when they reply, or they suggest another time."],
  ["Can I change or cancel?", "Yes. Open My bookings to reschedule or cancel, or just reply to the WhatsApp confirmation."],
  ["How long will my visit take?", "Every service shows its time. The booking page adds them up and only shows slots that fit."],
  ["Can I book for a group or a bride's party?", "Of course. Book one time and write the group size in the note, or WhatsApp the salon directly."],
  ["Where are you?", "Dubai Marina. Tap Directions on the Contact page to open the map."],
];

export const HOW: [string, string][] = [
  ["Choose", "Pick the services you want. See the time and price."],
  ["Pick a time", "Choose a day and a slot that fits all your services."],
  ["Send on WhatsApp", "Your request arrives with everything in it. The salon confirms."],
];
