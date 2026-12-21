import type { Metadata } from "next";
import { Report } from "@/components/amana/Report";

export const metadata: Metadata = { title: "Amana Dental | Monthly report", robots: { index: false, follow: false } };

export default function Page() {
  return <Report />;
}
