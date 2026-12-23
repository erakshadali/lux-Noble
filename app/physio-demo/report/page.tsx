import type { Metadata } from "next";
import { CLINIC } from "@/lib/physio/content";
import { Report } from "@/components/physio/Report";

export const metadata: Metadata = { title: `${CLINIC.name} | Monthly report`, robots: { index: false, follow: false } };

export default function Page() {
  return <Report />;
}
