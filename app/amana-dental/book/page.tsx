import type { Metadata } from "next";
import { CLINIC } from "@/lib/amana/content";
import { T } from "@/components/amana/AmanaLang";
import { BookingSection } from "@/components/amana/BookingForm";
import { PageHeader } from "@/components/amana/Sections";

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
