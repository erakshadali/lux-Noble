import type { Metadata } from "next";
import { Anton, Cormorant_Garamond } from "next/font/google";
import Shell from "@/components/omar/Shell";

const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400" });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: "Hair by Omar | Dubai Marina",
  description: "Cut, colour and bridal hair in Dubai Marina. Pick your services and book your chair in under a minute.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${cormorant.variable} ${anton.variable} omar-root`}>
      <Shell>{children}</Shell>
    </div>
  );
}
