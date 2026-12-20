import { AssistantTeaser, FinalCta, Hero, HowItWorks, Treatments, TrustStrip } from "@/components/amana/Sections";

export default function AmanaHome() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <Treatments limit={4} />
      <AssistantTeaser />
      <HowItWorks />
      <div className="pt-16 sm:pt-24"><FinalCta /></div>
    </>
  );
}
