import type { Metadata } from "next";
import { CLINIC } from "@/lib/amana/content";
import { Dashboard } from "@/components/amana/Dashboard";

export const metadata: Metadata = { title: `${CLINIC.name} | Doctor dashboard${CLINIC.demo ? " (demo)" : ""}`, robots: { index: false, follow: false } };

export default function Page() {
  return <Dashboard />;
}
