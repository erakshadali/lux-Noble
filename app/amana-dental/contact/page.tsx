import type { Metadata } from "next";
import { T } from "@/components/amana/AmanaLang";
import { FinalCta, PageHeader, Visit } from "@/components/amana/Sections";

export const metadata: Metadata = { title: "Visit us | Amana Dental" };

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow={<T en="Visit us" ar="زورنا" />}
        title={<T en="We'd love to see you" ar="يسعدنا استقبالك" />}
        desc={<T en="Find us in Muscat, call, or message us on WhatsApp." ar="تجدوننا في مسقط، اتصلوا بنا أو راسلونا عبر واتساب." />}
      />
      <Visit bare />
      <div className="pt-16 sm:pt-24"><FinalCta /></div>
    </>
  );
}
