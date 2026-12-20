import type { Metadata, Viewport } from "next";
import { Cairo, Plus_Jakarta_Sans } from "next/font/google";
import { LangShell } from "@/components/amana/AmanaLang";
import { ChatLauncher } from "@/components/amana/ChatAssistant";
import { DemoBanner, Footer, Header } from "@/components/amana/Sections";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-am", subsets: ["latin"], display: "swap" });
const cairo = Cairo({ variable: "--font-am-ar", subsets: ["arabic", "latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Amana Dental | Book online, chat with our assistant",
  description: "Demo website and AI assistant for Amana Dental, Muscat. Book appointments, ask questions in English or Arabic, get WhatsApp reminders.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0a6e6b", width: "device-width", initialScale: 1 };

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
