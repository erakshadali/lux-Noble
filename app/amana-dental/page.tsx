import { BookingSection } from "@/components/amana/BookingForm";
import { AssistantShowcase, DemoBanner, FinalCta, Footer, Header, Hero, HowItWorks, Treatments, TrustStrip, Visit } from "@/components/amana/Sections";

export default function AmanaHome() {
  return (
    <>
      <DemoBanner />
      <Header />
      <main>
        <Hero />
        <TrustStrip />
        <Treatments />
        <AssistantShowcase />
        <HowItWorks />
        <BookingSection />
        <Visit />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
