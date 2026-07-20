import Image from "next/image";
import Link from "next/link";
import { PageBanner } from "@/components/page-banner";
import { focusAreas, services, siteImages } from "@/lib/site-content";

export default function ServicesPage() {
  return (
    <div>
      <PageBanner
        eyebrow="Services"
        title="Clinical research services across key therapeutic areas."
        description="SYRI Research supports sponsors, patients, and study operations through coordinated clinical trial execution, site management, and research study support."
        imageSrc={siteImages.servicesHero}
        imageAlt="Laboratory setting for medical research services"
        primaryActionHref="/intake"
        primaryActionLabel="Start Intake"
        secondaryActionHref="/contact"
        secondaryActionLabel="Request a Call"
      />

      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <section>
          <p className="eyebrow-accent text-sm uppercase tracking-[0.35em]">Our Services</p>
          <div className="mt-8 space-y-10">
            {services.map((service) => (
              <div key={service.title} className="border-t border-slate-200 pt-8">
                <h2 className="title-accent font-display text-3xl sm:text-4xl">{service.title}</h2>
                <p className="mt-4 max-w-4xl text-base leading-8 text-slate-600">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 border-t border-slate-200 pt-12">
          <p className="eyebrow-accent text-sm uppercase tracking-[0.35em]">Focus Areas</p>
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            {focusAreas.map((item) => (
              <article
                key={item.title}
                className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,32,0.08)]"
              >
                <div className="relative h-64 overflow-hidden sm:h-72">
                  <Image src={item.imageSrc} alt={item.title} fill className="object-cover" />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,33,24,0.08)_0%,rgba(6,33,24,0.5)_100%)]" />
                </div>

                <div className="p-8 sm:p-10">
                  <p className="eyebrow-accent text-xs uppercase tracking-[0.32em]">Focus Area</p>
                  <h3 className="title-accent mt-4 font-display text-2xl sm:text-3xl">{item.title}</h3>
                  <p className="mt-4 text-base leading-8 text-slate-600">{item.description}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10">
            <Link href="/intake" className="brand-button-secondary px-6 py-3 text-sm font-semibold">
              Start intake
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
