import type { Metadata } from "next";
import { CLINIC } from "@/lib/physio/content";
import { Dashboard } from "@/components/physio/Dashboard";

export const metadata: Metadata = { title: `${CLINIC.name} | Clinic dashboard${CLINIC.demo ? " (demo)" : ""}`, robots: { index: false, follow: false } };

export default function Page() {
  return <Dashboard />;
}
