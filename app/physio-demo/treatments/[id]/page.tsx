import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TreatmentDetail } from "@/components/physio/TreatmentDetail";
import { TREATMENTS, treatmentById, CLINIC } from "@/lib/physio/content";

export const dynamicParams = false;
export const generateStaticParams = () => TREATMENTS.map((t) => ({ id: t.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: `${treatmentById(id)?.name.en ?? "Treatment"} | ${CLINIC.name}` };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!treatmentById(id)) notFound();
  return <TreatmentDetail id={id} />;
}
