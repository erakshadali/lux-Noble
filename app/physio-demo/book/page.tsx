import type { Metadata } from "next";
import { CLINIC } from "@/lib/physio/content";
import { T } from "@/components/physio/PhysioLang";
import { BookingSection } from "@/components/physio/BookingForm";
import { PageHeader } from "@/components/physio/Sections";

export const metadata: Metadata = { title: `Book an appointment | ${CLINIC.name}` };

export default function Page() {
  return (
    <>
      <div className="hidden sm:block">
      <PageHeader
        eyebrow={<T en="Book online" ar="احجز عبر الإنترنت" />}
        title={<T en="Choose a time that suits you" ar="اختر الوقت المناسب لك" />}
        desc={<T en="Pick a treatment, a day and a time. You'll get a confirmation and a reminder on WhatsApp." ar="اختر العلاج واليوم والوقت. ستصلك رسالة تأكيد وتذكير على واتساب." />}
      />
      </div>
      <BookingSection />
    </>
  );
}
