import { PageBanner } from "@/components/page-banner";
import { termsSections } from "@/lib/site-content";

export default function TermsConditionsPage() {
  return (
    <div>
      <PageBanner
        eyebrow="Terms & Conditions"
        title="Terms and Conditions"
        description="These terms describe the conditions governing access to and use of the SYRI Research website and its materials."
        imageSrc="/images/hero-contact.svg"
        imageAlt="Abstract banner representing policy and governance"
      />

      <div className="mx-auto max-w-4xl px-6 py-16 lg:px-10">
        <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Effective Date: July 10, 2023</p>
        <div className="mt-10 space-y-10">
          {termsSections.map((section) => (
            <section key={section.title} className="border-t border-slate-200 pt-8 first:border-t-0 first:pt-0">
              <h2 className="font-display text-3xl text-accent">{section.title}</h2>
              <p className="mt-4 text-base leading-8 text-slate-600">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
