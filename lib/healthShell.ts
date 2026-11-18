import type { ShellBiz } from "@/components/health/Shell";
import { company } from "@/config/company";
import { cityOf, deptsFor, hasRating, healthList, isMobile, isOman, mapQuery, palettes, regionOf, tel, waLink, type HealthBiz } from "./health";

export function shellFor(b: HealthBiz): ShellBiz {
  const p = palettes[b.kind];
  return {
    slug: b.slug,
    name: b.name,
    hi: b.hi,
    type: b.type,
    phone: b.phone,
    tel: tel(b),
    wa: isMobile(b) ? waLink(b, `Hello ${b.name}, I would like to know more about your services.`) : "",
    address: b.address,
    open24: b.open24,
    opens: b.opens,
    depts: deptsFor(b).map((d) => ({ slug: d.slug, name: d.name })),
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(b))}`,
    rating: b.rating,
    reviews: b.reviews,
    hasRating: hasRating(b),
    city: cityOf(b),
    place: cityOf(b) === regionOf(b) ? cityOf(b) : `${cityOf(b)}, ${regionOf(b)}`,
    oman: isOman(b),
    ...p,
    demoWa: `https://wa.me/${company.whatsapp}`,
  };
}

export const hospitalSlugs = () => healthList.filter((b) => b.type === "hospital").map((b) => ({ slug: b.slug }));
export const allSlugs = () => healthList.map((b) => ({ slug: b.slug }));
