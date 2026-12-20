import type { Metadata } from "next";
import { PageHeader, Treatments } from "@/components/amana/Sections";
import { T } from "@/components/amana/AmanaLang";

export const metadata: Metadata = { title: "Treatments | Amana Dental" };

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow={<T en="Treatments" ar="العلاجات" />}
        title={<T en="Everything for your whole family" ar="كل ما تحتاجه أسرتك" />}
        desc={<T en="Tap a treatment to see what to expect. Starting prices are samples; the clinic confirms the final price before any work." ar="اضغط على العلاج لمعرفة ما تتوقعه. الأسعار المعروضة نموذجية، وتؤكد العيادة السعر النهائي قبل أي إجراء." />}
      />
      <Treatments page />
    </>
  );
}
