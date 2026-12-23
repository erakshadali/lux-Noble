import type { Metadata, Viewport } from "next";
import { Cairo, Outfit } from "next/font/google";
import { LangShell } from "@/components/physio/PhysioLang";
import { CLINIC, cityShort } from "@/lib/physio/content";
import { ChatLauncher } from "@/components/physio/ChatAssistant";
import { DemoBanner, Footer, Header } from "@/components/physio/Sections";

const outfit = Outfit({ variable: "--font-ph", subsets: ["latin"], display: "swap" });
const cairo = Cairo({ variable: "--font-ph-ar", subsets: ["arabic", "latin"], display: "swap" });

export const metadata: Metadata = {
  title: `${CLINIC.name} | Physiotherapy: book online, chat with our assistant`,
  description: `${CLINIC.demo ? "Demo website and AI assistant for" : "Website and AI assistant for"} ${CLINIC.name}, ${cityShort("en")}. Tell us where it hurts, book a physiotherapy session, ask questions in English or Arabic, get WhatsApp reminders.`,
  robots: CLINIC.demo ? { index: false, follow: false } : { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0d1b2a", width: "device-width", initialScale: 1, interactiveWidget: "resizes-content" };

export default function PhysioLayout({ children }: { children: React.ReactNode }) {
  return (
    <LangShell className={`ph ${outfit.variable} ${cairo.variable} min-h-dvh`}>
      <DemoBanner />
      <Header />
      <main>{children}</main>
      <Footer />
      <ChatLauncher />
    </LangShell>
  );
}
