import Image from "next/image";
import Link from "next/link";
import { HeroInteractiveMedia } from "@/components/hero-interactive-media";
import {
  contactDetails,
  focusAreas,
  homeHighlights,
  homeStudySpotlights,
  services,
  siteImages,
} from "@/lib/site-content";

const operationalPillars = [
  "Patient intake",
  "Sponsor coordination",
  "Site operations",
  "Clinical follow-up",
];

export default function HomePage() {
  return (
    <div className="bg-white">
      <section className="hero-immersive relative overflow-hidden text-white">
        <div className="research-particles" aria-hidden="true" />
        <div className="ambient-orb ambient-orb-left" aria-hidden="true" />
        <div className="ambient-orb ambient-orb-right" aria-hidden="true" />

        <div className="relative mx-auto grid min-h-[calc(100vh-5rem)] max-w-7xl items-center gap-14 px-6 py-22 lg:grid-cols-[0.88fr_1.12fr] lg:px-10">
          <div className="animate-rise">
            <p className="text-sm uppercase tracking-[0.38em] text-accentSoft">
              SYRI Research Center
            </p>
            <h1 className="mt-5 max-w-4xl font-display text-5xl leading-[0.92] text-white sm:text-6xl lg:text-[4rem] xl:text-[4.5rem]">
              Where trusted
              <br />
              research access
              <br />
              meets clinical
              <br />
              execution.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300">
              SYRI brings together patient intake, study coordination, and disciplined
              research operations through a more refined digital front door.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/intake"
                className="brand-button-primary px-7 py-3.5 text-sm font-semibold"
              >
                Start Intake
              </Link>
              <Link
                href="/contact"
                className="brand-button-inverse px-7 py-3.5 text-sm font-semibold"
              >
                Contact Research Team
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              {operationalPillars.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/12 bg-white/6 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-slate-200 backdrop-blur-sm"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="animate-rise-delayed">
            <div className="relative pb-20">
              <HeroInteractiveMedia
                videoSrc={siteImages.homeHeroVideo}
                posterSrc={siteImages.homeHero}
                imageAlt="Clinical research video montage"
              />
              <div className="pointer-events-none absolute left-6 top-6">
                <div className="floating-card max-w-[16rem] rounded-[1.6rem] border border-white/18 bg-[#071513de] px-5 py-4 shadow-[0_18px_40px_rgba(0,0,0,0.32)] backdrop-blur-xl">
                  <p className="text-xs uppercase tracking-[0.3em] text-accentSoft">Patient Journey</p>
                  <p className="mt-2 font-display text-[1.55rem] leading-tight text-white">
                    Guided enrollment with cleaner clinical follow-through.
                  </p>
                </div>
              </div>
              <div className="pointer-events-none absolute bottom-6 left-5 right-5 flex flex-wrap gap-2.5">
                {focusAreas.slice(0, 4).map((item) => (
                  <span
                    key={item.title}
                    className="rounded-full border border-white/12 bg-black/45 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md"
                  >
                    {item.title}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-2 flex items-center gap-4 text-xs uppercase tracking-[0.28em] text-slate-400">
              <div className="scroll-indicator">
                <span className="scroll-indicator-dot" />
              </div>
              Scroll to explore
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#071714] text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 lg:grid-cols-[0.82fr_1.18fr] lg:px-10">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-accentSoft">Clinical Research</p>
            <h2 className="mt-4 max-w-3xl font-display text-4xl leading-tight text-white sm:text-5xl">
              What participation and study delivery look like at SYRI.
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
              SYRI supports clinical studies through structured intake, careful participant
              communication, and operations that stay aligned with sponsor expectations and
              patient care standards.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {homeHighlights.map((item) => (
              <section
                key={item.heading}
                className="rounded-[1.8rem] border border-white/10 bg-white/[0.05] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.2)] backdrop-blur-sm"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/15 text-accentSoft">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M5 12h14M12 5v14" />
                  </svg>
                </div>
                <h3 className="font-display text-2xl leading-tight text-white">{item.heading}</h3>
                <p className="mt-4 text-sm leading-7 text-slate-300">{item.body}</p>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-[linear-gradient(180deg,#f3fbf8_0%,#ffffff_100%)]">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
          <div className="max-w-3xl">
            <p className="eyebrow-accent text-sm uppercase tracking-[0.35em]">Current Focus Areas</p>
            <h2 className="title-accent mt-4 font-display text-4xl sm:text-5xl">
              Therapeutic areas supported with stronger patient and study flow.
            </h2>
          </div>

          <div className="mt-12 space-y-8">
            {homeStudySpotlights.map((item, index) => (
              <section
                key={item.title}
                className={`overflow-hidden rounded-[2rem] border border-slate-200 shadow-[0_20px_60px_rgba(15,23,32,0.08)] ${
                  index % 2 === 0 ? "bg-[#071512] text-white" : "bg-white"
                }`}
              >
                <div className="grid gap-0 lg:grid-cols-[1.04fr_0.96fr]">
                  <div className={`relative min-h-[320px] lg:min-h-[420px] ${index % 2 === 1 ? "lg:order-2" : ""}`}>
                    <Image
                      src={item.imageSrc}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,21,18,0.02)_0%,rgba(7,21,18,0.44)_100%)]" />
                  </div>

                  <div className={`flex items-center p-8 sm:p-10 lg:p-12 ${index % 2 === 1 ? "lg:order-1" : ""}`}>
                    <div className="max-w-2xl">
                      <p
                        className={`text-xs uppercase tracking-[0.28em] ${
                          index % 2 === 0 ? "text-accentSoft" : "text-slate-500"
                        }`}
                      >
                        Study Spotlight
                      </p>
                      <h3
                        className={`mt-4 font-display text-3xl sm:text-4xl ${
                          index % 2 === 0 ? "text-white" : "title-accent"
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p
                        className={`mt-5 text-base leading-8 ${
                          index % 2 === 0 ? "text-slate-300" : "text-slate-600"
                        }`}
                      >
                        {item.summary}
                      </p>
                      <div className="mt-8">
                        <Link
                          href="/services"
                          className={`inline-flex items-center gap-3 px-5 py-3 text-sm font-semibold ${
                            index % 2 === 0
                              ? "brand-button-inverse"
                              : "brand-button-secondary"
                          }`}
                        >
                          Explore services
                          <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </div>

          <div className="mt-10 flex justify-center sm:justify-end">
            <Link href="/services" className="brand-button-secondary px-6 py-3 text-sm font-semibold">
              See more focus areas
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="eyebrow-accent text-sm uppercase tracking-[0.35em]">Core Services</p>
              <h2 className="title-accent mt-4 font-display text-4xl sm:text-5xl">
                Operational support shaped for modern research sites.
              </h2>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
                From intake capture through sponsor-facing coordination, the website and CRM are
                designed to keep communication cleaner and execution more dependable.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {services.map((service, index) => (
                <section
                  key={service.title}
                  className={`rounded-[1.8rem] border p-6 shadow-[0_16px_40px_rgba(15,23,32,0.06)] ${
                    index === 1
                      ? "border-[#0d2925] bg-[#0d2925] text-white"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <p
                    className={`text-xs uppercase tracking-[0.28em] ${
                      index === 1 ? "text-accentSoft" : "text-slate-500"
                    }`}
                  >
                    Service {index + 1}
                  </p>
                  <h3
                    className={`mt-4 font-display text-2xl leading-tight ${
                      index === 1 ? "text-white" : "title-accent"
                    }`}
                  >
                    {service.title}
                  </h3>
                  <p
                    className={`mt-4 text-sm leading-7 ${
                      index === 1 ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {service.description}
                  </p>
                </section>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-[#071512] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-24 lg:grid-cols-[0.92fr_1.08fr] lg:px-10">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-accentSoft">Contact Us</p>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl">
              Reach the research team with clarity and speed.
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
              Patients, sponsors, and referring teams can use the structured intake and contact
              pathways to get routed for the right follow-up.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-[1.8rem] border border-white/10 bg-white/[0.05] p-7 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.28em] text-accentSoft">Headquarters</p>
              <div className="mt-5 space-y-2 text-base leading-8 text-white">
                {contactDetails.headquarters.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <p className="mt-5 text-sm leading-7 text-slate-300">{contactDetails.coverage}</p>
            </div>

            <div className="rounded-[1.8rem] border border-white/10 bg-white/[0.05] p-7 backdrop-blur-sm">
              <p className="text-xs uppercase tracking-[0.28em] text-accentSoft">Hours & Contact</p>
              <div className="mt-5 space-y-2 text-sm leading-7 text-slate-300">
                {contactDetails.hours.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p>General Line: {contactDetails.generalLine}</p>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={`mailto:${contactDetails.email}`}
                  className="brand-button-inverse px-5 py-3 text-sm font-semibold"
                >
                  {contactDetails.email}
                </Link>
                <Link
                  href={`tel:${contactDetails.phone}`}
                  className="brand-button-primary px-5 py-3 text-sm font-semibold"
                >
                  {contactDetails.phoneDisplay}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
