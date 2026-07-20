import Link from "next/link";
import { ContactRequestForm } from "@/components/contact-request-form";
import { PageBanner } from "@/components/page-banner";
import { contactDetails, siteImages } from "@/lib/site-content";

export default function ContactPage() {
  return (
    <div>
      <PageBanner
        eyebrow="Contact Us"
        title="Reach Out Now"
        description="Please contact SYRI Research directly with any questions, comments, or scheduling inquiries."
        imageSrc={siteImages.contactHero}
        imageAlt="Doctor reviewing consultation paperwork with a patient"
        primaryActionHref="#contact-form"
        primaryActionLabel="Open Contact Form"
        secondaryActionHref="/intake"
        secondaryActionLabel="Start Intake"
      />

      <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr]">
          <section>
            <p className="eyebrow-accent text-sm uppercase tracking-[0.35em]">Get in Touch</p>
            <h2 className="title-accent mt-4 font-display text-4xl">SYRI Research Center</h2>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
              Please contact us directly with any questions, comments, or scheduling
              inquiries you may have.
            </p>
            <div className="mt-8 space-y-2 text-base leading-8 text-slate-700">
              <p className="font-semibold text-ink">Address</p>
              {contactDetails.headquarters.map((line) => (
                <p key={line} className="font-semibold text-ink">
                  {line}
                </p>
              ))}
            </div>
            <p className="mt-8 text-base leading-8 text-slate-600">{contactDetails.coverage}</p>
          </section>

          <section className="border-t border-slate-200 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <p className="eyebrow-accent text-sm uppercase tracking-[0.35em]">Business Hours</p>
            <div className="mt-6 space-y-3 text-base leading-8 text-slate-600">
              {contactDetails.hours.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>

            <div className="mt-10 rounded-[1.75rem] border border-slate-200 bg-slate-50/80 p-6">
              <p className="eyebrow-accent text-xs uppercase tracking-[0.32em]">Direct Contact</p>
              <div className="mt-5 space-y-5 text-base leading-7">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Email
                  </p>
                  <p className="mt-1 font-semibold text-ink">{contactDetails.email}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Phone
                  </p>
                  <p className="mt-1 font-semibold text-ink">{contactDetails.phoneDisplay}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href={`mailto:${contactDetails.email}`}
                className="brand-button-secondary px-5 py-3 text-sm font-semibold"
              >
                Send Email
              </Link>
              <Link
                href={`tel:${contactDetails.phone}`}
                className="brand-button-primary px-5 py-3 text-sm font-semibold"
              >
                Call Now
              </Link>
            </div>
          </section>
        </div>

        <div id="contact-form">
          <ContactRequestForm />
        </div>
      </div>
    </div>
  );
}
