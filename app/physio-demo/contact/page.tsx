import type { Metadata } from "next";
import { CLINIC, cityShort } from "@/lib/physio/content";
import { T } from "@/components/physio/PhysioLang";
import { FinalCta, PageHeader, Visit } from "@/components/physio/Sections";

export const metadata: Metadata = { title: `Visit us | ${CLINIC.name}` };

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow={<T en="Visit us" ar="زورنا" />}
        title={<T en="We'd love to see you" ar="يسعدنا استقبالك" />}
        desc={<T en={`Find us in ${cityShort("en")}, call, or message us on WhatsApp.`} ar={`تجدوننا في ${cityShort("ar")}، اتصلوا بنا أو راسلونا عبر واتساب.`} />}
      />
      <Visit bare />
      <div className="pt-16 sm:pt-24"><FinalCta /></div>
    </>
  );
}
