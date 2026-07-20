"use client";

import { useState } from "react";
import { FieldError } from "@/components/field-error";
import {
  contactPreferredMethods,
  contactTopics,
  createEmptyContactRequestPayload,
  hasContactRequestErrors,
  type ContactRequestFieldErrors,
  type ContactRequestPayload,
  type ContactRequestSubmissionResult,
  validateContactRequestPayload,
} from "@/lib/contact-requests";

function inputClassName(hasError: boolean) {
  return `mt-2 w-full rounded-2xl border px-4 py-3 text-sm text-ink outline-none transition ${
    hasError
      ? "border-rose-300 bg-rose-50 focus:border-rose-500"
      : "border-slate-200 bg-white focus:border-accent"
  }`;
}

export function ContactRequestForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [payload, setPayload] = useState<ContactRequestPayload>(
    createEmptyContactRequestPayload,
  );
  const [errors, setErrors] = useState<ContactRequestFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState<ContactRequestSubmissionResult | null>(null);
  const [serverError, setServerError] = useState("");

  function updateField<K extends keyof ContactRequestPayload>(
    field: K,
    value: ContactRequestPayload[K],
  ) {
    setPayload((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit() {
    const nextErrors = validateContactRequestPayload(payload);
    setErrors(nextErrors);
    setServerError("");

    if (hasContactRequestErrors(nextErrors)) {
      return;
    }

    try {
      setSubmitting(true);
      const response = await fetch("/api/contact-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message || "Unable to submit contact request.");
      }

      const data = (await response.json()) as ContactRequestSubmissionResult;
      setSubmission(data);
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Unable to submit contact request.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-12 border-t border-slate-200 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow-accent text-sm uppercase tracking-[0.35em]">Contact Request</p>
          <h3 className="title-accent mt-3 font-display text-3xl">
            Speak with the SYRI Research team.
          </h3>
          <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
            Use the form below to send your questions, scheduling inquiries, or research-related
            requests, and a member of our team will follow up with you.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          className="brand-button-primary px-6 py-3 text-sm font-semibold"
        >
          {isOpen ? "Close Form" : "Send Inquiry"}
        </button>
      </div>

      {isOpen ? (
        <div className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-panel sm:p-10">
          {submission ? (
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-accent">Request Received</p>
              <h4 className="mt-4 font-display text-4xl text-accent">
                Your message has been received.
              </h4>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                <div className="rounded-[1.5rem] border border-slate-200 bg-shell p-5">
                  <p className="text-xs uppercase tracking-[0.25em] text-accent">Record ID</p>
                  <p className="mt-2 text-lg font-semibold text-ink">{submission.recordId}</p>
                </div>
                <div className="rounded-[1.5rem] border border-slate-200 bg-shell p-5">
                  <p className="text-xs uppercase tracking-[0.25em] text-accent">Status</p>
                  <p className="mt-2 text-lg font-semibold text-ink">{submission.crmStatus}</p>
                </div>
              </div>
              <div className="mt-8 rounded-[1.5rem] border border-slate-200 bg-white p-5">
                <p className="text-xs uppercase tracking-[0.25em] text-accent">Next Steps</p>
                <div className="mt-3 grid gap-3">
                  {submission.nextSteps.map((item) => (
                    <div
                      key={item}
                      className="rounded-2xl border border-slate-200 bg-shell px-4 py-4 text-sm text-slate-700"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Full Name</span>
                <input
                  className={inputClassName(Boolean(errors.fullName))}
                  value={payload.fullName}
                  onChange={(event) => updateField("fullName", event.target.value)}
                />
                <FieldError message={errors.fullName} />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-slate-700">Email Address</span>
                <input
                  type="email"
                  className={inputClassName(Boolean(errors.email))}
                  value={payload.email}
                  onChange={(event) => updateField("email", event.target.value)}
                />
                <FieldError message={errors.email} />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-slate-700">Phone Number</span>
                <input
                  className={inputClassName(Boolean(errors.phone))}
                  value={payload.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                />
                <FieldError message={errors.phone} />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-slate-700">Inquiry Topic</span>
                <select
                  className={inputClassName(Boolean(errors.topic))}
                  value={payload.topic}
                  onChange={(event) => updateField("topic", event.target.value)}
                >
                  <option value="">Select a topic</option>
                  {contactTopics.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <FieldError message={errors.topic} />
              </label>

              <label className="block md:col-span-2">
                <span className="text-sm font-medium text-slate-700">Preferred Contact Method</span>
                <select
                  className={inputClassName(Boolean(errors.preferredContactMethod))}
                  value={payload.preferredContactMethod}
                  onChange={(event) =>
                    updateField("preferredContactMethod", event.target.value)
                  }
                >
                  <option value="">Select a contact method</option>
                  {contactPreferredMethods.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <FieldError message={errors.preferredContactMethod} />
              </label>

              <label className="block md:col-span-2">
                <span className="text-sm font-medium text-slate-700">Message</span>
                <textarea
                  rows={6}
                  className={inputClassName(Boolean(errors.message))}
                  value={payload.message}
                  onChange={(event) => updateField("message", event.target.value)}
                />
                <FieldError message={errors.message} />
              </label>

              <label className="md:col-span-2 flex items-start gap-3 rounded-[1.5rem] border border-slate-200 bg-white p-5">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4"
                  checked={payload.consentToContact}
                  onChange={(event) => updateField("consentToContact", event.target.checked)}
                />
                <span className="text-sm leading-7 text-slate-700">
                  I consent to being contacted by SYRI Research regarding this inquiry.
                </span>
              </label>
              <div className="md:col-span-2">
                <FieldError message={errors.consentToContact} />
              </div>

              {serverError ? (
                <p className="md:col-span-2 text-sm text-rose-600">{serverError}</p>
              ) : null}

              <div className="md:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="brand-button-primary px-6 py-3 text-sm font-semibold"
                >
                  {submitting ? "Submitting..." : "Submit Contact Request"}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
