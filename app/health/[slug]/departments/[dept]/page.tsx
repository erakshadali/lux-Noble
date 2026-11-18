import { notFound } from "next/navigation";
import { DeptPage } from "@/components/health/pages";
import { deptsFor, getHealth, healthList } from "@/lib/health";
import { shellFor } from "@/lib/healthShell";

export const dynamicParams = false;

export function generateStaticParams() {
  return healthList.flatMap((b) => deptsFor(b).map((d) => ({ slug: b.slug, dept: d.slug })));
}

export default async function Page({ params }: { params: Promise<{ slug: string; dept: string }> }) {
  const { slug, dept } = await params;
  const b = getHealth(slug);
  if (!b) notFound();
  const depts = deptsFor(b);
  const d = depts.find((x) => x.slug === dept);
  if (!d) notFound();
  return <DeptPage b={b} s={shellFor(b)} depts={depts} d={d} />;
}
