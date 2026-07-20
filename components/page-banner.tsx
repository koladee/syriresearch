import Link from "next/link";
import { HeroInteractiveMedia } from "@/components/hero-interactive-media";

type PageBannerProps = {
  eyebrow: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  primaryActionHref?: string;
  primaryActionLabel?: string;
  secondaryActionHref?: string;
  secondaryActionLabel?: string;
};

export function PageBanner({
  eyebrow,
  title,
  description,
  imageSrc,
  imageAlt,
  primaryActionHref,
  primaryActionLabel,
  secondaryActionHref,
  secondaryActionLabel,
}: PageBannerProps) {
  return (
    <section className="hero-immersive relative overflow-hidden text-white">
      <div className="research-particles" aria-hidden="true" />
      <div className="ambient-orb ambient-orb-left" aria-hidden="true" />
      <div className="ambient-orb ambient-orb-right" aria-hidden="true" />

      <div className="relative mx-auto grid min-h-[calc(92vh-4rem)] max-w-7xl items-center gap-12 px-6 py-18 lg:grid-cols-[0.88fr_1.12fr] lg:px-10">
        <div className="animate-rise">
          <p className="text-sm uppercase tracking-[0.38em] text-accentSoft">{eyebrow}</p>
          <h1 className="mt-5 max-w-4xl font-display text-4xl leading-[0.92] text-white sm:text-5xl lg:text-[4.3rem]">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">{description}</p>
          {primaryActionHref || secondaryActionHref ? (
            <div className="mt-8 flex flex-wrap gap-4">
              {primaryActionHref && primaryActionLabel ? (
                <Link
                  href={primaryActionHref}
                  className="brand-button-primary px-6 py-3 text-sm font-semibold"
                >
                  {primaryActionLabel}
                </Link>
              ) : null}
              {secondaryActionHref && secondaryActionLabel ? (
                <Link
                  href={secondaryActionHref}
                  className="brand-button-inverse px-6 py-3 text-sm font-semibold"
                >
                  {secondaryActionLabel}
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="relative animate-rise-delayed">
          <HeroInteractiveMedia imageSrc={imageSrc} imageAlt={imageAlt} compact />
          <div className="pointer-events-none absolute left-6 top-6 hidden sm:block">
            <div className="floating-card rounded-[1.55rem] border border-white/18 bg-[#071513de] px-5 py-4 shadow-[0_18px_40px_rgba(0,0,0,0.32)] backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.3em] text-accentSoft">Clinical Research</p>
              <p className="mt-2 max-w-[14rem] font-display text-2xl leading-tight text-white">
                Patient-centered enrollment and study coordination.
              </p>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-4 text-xs uppercase tracking-[0.28em] text-slate-400">
            <div className="scroll-indicator">
              <span className="scroll-indicator-dot" />
            </div>
            Scroll to explore
          </div>
        </div>
      </div>
    </section>
  );
}
