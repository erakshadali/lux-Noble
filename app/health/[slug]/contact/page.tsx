import { notFound } from "next/navigation";
import { ContactPage } from "@/components/health/pages";
import { deptsFor, getHealth } from "@/lib/health";
import { allSlugs, shellFor } from "@/lib/healthShell";

export const dynamicParams = false;
export const generateStaticParams = allSlugs;

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = getHealth(slug);
  if (!b) notFound();
  return <ContactPage b={b} s={shellFor(b)} depts={deptsFor(b)} />;
}
