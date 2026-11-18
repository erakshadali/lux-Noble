import { notFound } from "next/navigation";
import { FacilitiesPage } from "@/components/health/pages";
import { deptsFor, getHealth } from "@/lib/health";
import { hospitalSlugs, shellFor } from "@/lib/healthShell";

export const dynamicParams = false;
export const generateStaticParams = hospitalSlugs;

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = getHealth(slug);
  if (!b) notFound();
  return <FacilitiesPage b={b} s={shellFor(b)} depts={deptsFor(b)} />;
}
