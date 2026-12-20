import type { Metadata } from "next";
import { Dashboard } from "@/components/amana/Dashboard";

export const metadata: Metadata = { title: "Amana Dental | Doctor dashboard (demo)", robots: { index: false, follow: false } };

export default function Page() {
  return <Dashboard />;
}
