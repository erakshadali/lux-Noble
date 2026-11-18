import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Shell from "@/components/health/Shell";
import { cityOf, getHealth, regionOf } from "@/lib/health";
import { allSlugs, shellFor } from "@/lib/healthShell";

export const dynamicParams = false;
export const generateStaticParams = allSlugs;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const b = getHealth(slug);
  if (!b) return {};
  return {
    title: `${b.name}, ${cityOf(b)}`,
    description: `${b.name} in ${cityOf(b)}, ${regionOf(b)}. Sample website by Onwebsite.`,
    robots: { index: false, follow: false },
  };
}

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = getHealth(slug);
  if (!b) notFound();
  return <Shell b={shellFor(b)}>{children}</Shell>;
}
