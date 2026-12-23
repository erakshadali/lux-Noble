import type { Metadata } from "next";
import { CLINIC } from "@/lib/physio/content";
import { T } from "@/components/physio/PhysioLang";
import { AssistantShowcase, HowItWorks, PageHeader } from "@/components/physio/Sections";

export const metadata: Metadata = { title: `AI assistant | ${CLINIC.name}` };

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow={<T en="AI assistant" ar="المساعد الذكي" />}
        title={<T en="Meet your 24/7 receptionist" ar="تعرف على موظف الاستقبال على مدار الساعة" />}
        desc={<T en="Try it right here. Ask a question or book an appointment, in English or Arabic." ar="جرّبه هنا مباشرة. اسأل أو احجز موعداً بالعربية أو الإنجليزية." />}
      />
      <AssistantShowcase />
      <HowItWorks />
    </>
  );
}
