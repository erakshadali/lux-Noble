import type { Metadata, Viewport } from "next";
import { Cairo, Plus_Jakarta_Sans } from "next/font/google";
import { LangShell } from "@/components/amana/AmanaLang";
import { CLINIC, cityShort } from "@/lib/amana/content";
import { ChatLauncher } from "@/components/amana/ChatAssistant";
import { DemoBanner, Footer, Header } from "@/components/amana/Sections";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-am", subsets: ["latin"], display: "swap" });
const cairo = Cairo({ variable: "--font-am-ar", subsets: ["arabic", "latin"], display: "swap" });

export const metadata: Metadata = {
  title: `${CLINIC.name} | Book online, chat with our assistant`,
  description: `${CLINIC.demo ? "Demo website and AI assistant for" : "Website and AI assistant for"} ${CLINIC.name}, ${cityShort("en")}. Book appointments, ask questions in English or Arabic, get WhatsApp reminders.`,
  robots: CLINIC.demo ? { index: false, follow: false } : { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0a6e6b", width: "device-width", initialScale: 1, interactiveWidget: "resizes-content" };

export default function AmanaLayout({ children }: { children: React.ReactNode }) {
  return (
    <LangShell className={`am ${jakarta.variable} ${cairo.variable} min-h-dvh`}>
      <DemoBanner />
      <Header />
      <main>{children}</main>
      <Footer />
      <ChatLauncher />
    </LangShell>
  );
}
