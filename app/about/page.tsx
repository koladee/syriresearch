import { PageBanner } from "@/components/page-banner";
import { aboutIntro, homeHighlights, siteImages } from "@/lib/site-content";

export default function AboutPage() {
  return (
    <div>
      <PageBanner
        eyebrow="About Us"
        title="Innovative Healthcare Research"
        description="SYRI Research supports clinical studies with a focus on scientific integrity, patient safety, and clear research operations."
        imageSrc={siteImages.aboutHero}
        imageAlt="Advanced healthcare research visualization"
        primaryActionHref="/experts"
        primaryActionLabel="Meet Our Experts"
        secondaryActionHref="/contact"
        secondaryActionLabel="Contact SYRI"
      />

      <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
        <div className="space-y-6 text-lg leading-8 text-slate-600">
          {aboutIntro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-14 space-y-10">
          {homeHighlights.map((item) => (
            <section key={item.heading} className="border-t border-slate-200 pt-8">
              <h2 className="title-accent font-display text-3xl sm:text-4xl">{item.heading}</h2>
              <p className="mt-4 text-base leading-8 text-slate-600">{item.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
