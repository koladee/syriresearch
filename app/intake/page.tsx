import { IntakeForm } from "@/components/intake-form";
import { PageBanner } from "@/components/page-banner";
import { siteImages } from "@/lib/site-content";

export default function IntakePage() {
  return (
    <div>
      <PageBanner
        eyebrow="Patient Intake"
        title="Start Your Intake"
        description="Share your details, symptoms, and preferred contact method so the SYRI Research team can review your inquiry."
        imageSrc={siteImages.intakeHero}
        imageAlt="Medical researcher reviewing lab findings on a tablet"
        secondaryActionHref="/contact"
        secondaryActionLabel="General Contact"
      />
      <div className="mx-auto mt-10 max-w-6xl px-6 pb-20 lg:px-10">
        <div className="rounded-[2.4rem] bg-[radial-gradient(circle_at_top_left,rgba(88,195,168,0.16),transparent_34%),linear-gradient(180deg,rgba(247,252,250,0.96),rgba(239,248,244,0.92))] p-3 sm:p-4">
          <IntakeForm />
        </div>
      </div>
    </div>
  );
}
