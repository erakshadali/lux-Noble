import type { Metadata } from "next";
import { CLINIC } from "@/lib/physio/content";
import { PageHeader, Treatments } from "@/components/physio/Sections";
import { T } from "@/components/physio/PhysioLang";

export const metadata: Metadata = { title: `Treatments | ${CLINIC.name}` };

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow={<T en="Treatments" ar="العلاجات" />}
        title={<T en="Everything for your whole family" ar="كل ما تحتاجه أسرتك" />}
        desc={<T en={CLINIC.demo ? "Tap a treatment to see what to expect. Starting prices are samples; the clinic confirms the final price before any work." : "Tap a treatment to see what to expect. The clinic confirms the final price before any work."} ar={CLINIC.demo ? "اضغط على العلاج لمعرفة ما تتوقعه. الأسعار المعروضة نموذجية، وتؤكد العيادة السعر النهائي قبل أي إجراء." : "اضغط على العلاج لمعرفة ما تتوقعه. تؤكد العيادة السعر النهائي قبل أي إجراء."} />}
      />
      <Treatments page />
    </>
  );
}
