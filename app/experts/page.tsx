import Image from "next/image";
import { PageBanner } from "@/components/page-banner";
import { experts, siteImages } from "@/lib/site-content";

export default function ExpertsPage() {
  return (
    <div>
      <PageBanner
        eyebrow="Meet Our Experts"
        title="Experienced physicians supporting SYRI Research."
        description="Meet the physicians and specialists supporting SYRI Research across multiple clinical focus areas."
        imageSrc={siteImages.expertsHero}
        imageAlt="Research clinic team working with diagnostic equipment"
      />

      <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {experts.map((expert) => (
            <section key={expert.name} className="border-t border-slate-200 pt-6">
              <div className="overflow-hidden rounded-sm bg-mist">
                <Image
                  src={expert.imageSrc}
                  alt={expert.name}
                  width={720}
                  height={720}
                  className="aspect-square w-full object-cover"
                />
              </div>
              <h2 className="title-accent mt-5 font-display text-2xl">{expert.name}</h2>
              <p className="eyebrow-accent mt-2 text-sm uppercase tracking-[0.22em]">
                {expert.specialty}
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">{expert.blurb}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
