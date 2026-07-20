"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FieldError } from "@/components/field-error";
import { focusAreas } from "@/lib/site-content";
import {
  complaintCategories,
  createEmptyIntakePayload,
  hasIntakeErrors,
  intakeServiceLines,
  marketingSources,
  preferredContactMethods,
  type IntakeFieldErrors,
  type IntakePayload,
  type IntakeSubmissionResult,
  validateIntakePayload,
} from "@/lib/intake";

type IntakeFormProps = {
  endpoint?: string;
  initialPayload?: Partial<IntakePayload>;
  lockedFields?: (keyof IntakePayload)[];
  eyebrow?: string;
  title?: string;
  submitLabel?: string;
  successTitle?: string;
  showPortalAccess?: boolean;
};

const steps = [
  { id: 0, label: "Contact" },
  { id: 1, label: "Medical Context" },
  { id: 2, label: "Consent" },
] as const;

function inputClassName(hasError: boolean) {
  return `mt-2 w-full rounded-2xl border px-4 py-3 text-sm text-ink outline-none transition ${
    hasError
      ? "border-rose-300 bg-rose-50 focus:border-rose-500"
      : "border-[#d4e7e1] bg-[#f7fcfa] focus:border-accent focus:bg-white"
  }`;
}

export function IntakeForm({
  endpoint = "/api/intake",
  initialPayload,
  lockedFields = [],
  eyebrow = "Intake",
  title = "Patient information form.",
  submitLabel = "Submit Intake",
  successTitle = "Your intake has been submitted.",
  showPortalAccess = true,
}: IntakeFormProps) {
  const [step, setStep] = useState(0);
  const [payload, setPayload] = useState<IntakePayload>(() => ({
    ...createEmptyIntakePayload(),
    ...initialPayload,
  }));
  const [errors, setErrors] = useState<IntakeFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState<IntakeSubmissionResult | null>(null);
  const [serverError, setServerError] = useState("");

  const progress = useMemo(() => ((step + 1) / steps.length) * 100, [step]);
  const lockedFieldSet = useMemo(() => new Set(lockedFields), [lockedFields]);

  function isLocked(field: keyof IntakePayload) {
    return lockedFieldSet.has(field);
  }

  function updateField<K extends keyof IntakePayload>(field: K, value: IntakePayload[K]) {
    setPayload((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function updateChoiceField<
    K extends "serviceLine" | "focusArea" | "complaintCategory",
    O extends "serviceLineOther" | "focusAreaOther" | "complaintCategoryOther",
  >(field: K, otherField: O, value: string) {
    setPayload((current) => ({
      ...current,
      [field]: value,
      [otherField]: value === "Other" ? current[otherField] : "",
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      delete next[otherField];
      return next;
    });
  }

  function handleFiles(fileList: FileList | null) {
    const names = fileList ? Array.from(fileList).map((file) => file.name) : [];
    updateField("fileNames", names);
  }

  function validateCurrentStep() {
    const nextErrors = validateIntakePayload(payload);
    const fieldsByStep: Record<number, (keyof IntakePayload)[]> = {
      0: ["fullName", "email", "phone", "city", "state", "dateOfBirth"],
      1: [
        "diagnosisDate",
        "serviceLine",
        "serviceLineOther",
        "focusArea",
        "focusAreaOther",
        "complaintCategory",
        "complaintCategoryOther",
        "symptoms",
        "supportingDetails",
        "preferredContactMethod",
        "marketingSource",
      ],
      2: ["consentToContact", "acceptPrivacy"],
    };

    const filtered = Object.fromEntries(
      Object.entries(nextErrors).filter(([key]) =>
        fieldsByStep[step].includes(key as keyof IntakePayload),
      ),
    ) as IntakeFieldErrors;

    setErrors(filtered);
    return !hasIntakeErrors(filtered);
  }

  function nextStep() {
    if (!validateCurrentStep()) {
      return;
    }

    setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  function previousStep() {
    setStep((current) => Math.max(current - 1, 0));
  }

  async function submit() {
    const nextErrors = validateIntakePayload(payload);
    setErrors(nextErrors);
    setServerError("");

    if (hasIntakeErrors(nextErrors)) {
      return;
    }

    try {
      setSubmitting(true);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message || "Unable to submit intake form.");
      }

      const data = (await response.json()) as IntakeSubmissionResult;
      setSubmission(data);
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Unable to submit intake form.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submission) {
    return (
      <section className="rounded-[2rem] border border-[#d9ece5] bg-[radial-gradient(circle_at_top_left,rgba(95,194,171,0.18),transparent_32%),linear-gradient(180deg,rgba(255,255,255,0.98),rgba(244,251,248,0.98))] p-8 shadow-panel sm:p-10">
        <p className="text-sm uppercase tracking-[0.35em] text-accent">Submission Received</p>
        <h2 className="mt-4 font-display text-4xl text-accent">{successTitle}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-[1.5rem] border border-[#d8ebe4] bg-[linear-gradient(180deg,#ffffff_0%,#f4fbf8_100%)] p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-accent">Record ID</p>
            <p className="mt-2 text-lg font-semibold text-ink">{submission.recordId}</p>
          </div>
          <div className="rounded-[1.5rem] border border-[#d8ebe4] bg-[linear-gradient(180deg,#ffffff_0%,#f4fbf8_100%)] p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-accent">Status</p>
            <p className="mt-2 text-lg font-semibold text-ink">{submission.crmStatus}</p>
          </div>
        </div>
        <div className="mt-8 rounded-[1.5rem] border border-[#d8ebe4] bg-white/95 p-5">
          <p className="text-xs uppercase tracking-[0.25em] text-accent">Next Steps</p>
          <div className="mt-3 grid gap-3">
            {submission.nextSteps.map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-[#d8ebe4] bg-[#f5fbf8] px-4 py-4 text-sm text-slate-700"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
        {submission.recordUrl ? (
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={submission.recordUrl}
              className="brand-button-primary px-5 py-3 text-sm font-semibold"
            >
              Open Intake Record
            </Link>
          </div>
        ) : null}
        {showPortalAccess && submission.portalAccess ? (
          <div className="mt-8 rounded-[1.5rem] border border-[#d8ebe4] bg-white/95 p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-accent">Patient Portal Access</p>
            <div className="mt-3 grid gap-3 text-sm leading-7 text-slate-700">
              <p>
                Portal account email:{" "}
                <span className="font-semibold text-ink">{submission.portalAccess.email}</span>
              </p>
              {submission.portalAccess.requiresPasswordSetup ? (
                <>
                  <p>
                    A secure password setup link is ready for this account.
                  </p>
                  {submission.portalAccess.setupUrl ? (
                    <div className="flex flex-wrap gap-3">
                      <Link
                        href={submission.portalAccess.setupUrl}
                        className="brand-button-primary px-5 py-3 text-sm font-semibold"
                      >
                        Set Portal Password
                      </Link>
                      <Link
                        href={submission.portalAccess.loginUrl}
                        className="brand-button-secondary px-5 py-3 text-sm font-semibold"
                      >
                        Go to Login
                      </Link>
                    </div>
                  ) : (
                    <p>
                      Check the acknowledgement email for the secure setup link, then use the login page
                      after the password is created.
                    </p>
                  )}
                </>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <p>The patient account is ready for sign-in.</p>
                  <Link
                    href={submission.portalAccess.loginUrl}
                    className="brand-button-secondary px-5 py-3 text-sm font-semibold"
                  >
                    Open Login
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </section>
    );
  }

  return (
    <section className="rounded-[2rem] border border-[#d9ece5] bg-[radial-gradient(circle_at_top_left,rgba(95,194,171,0.2),transparent_32%),linear-gradient(180deg,rgba(255,255,255,0.98),rgba(244,251,248,0.98))] p-8 shadow-panel sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-accent">{eyebrow}</p>
          <h2 className="mt-3 font-display text-4xl text-accent">{title}</h2>
        </div>
        <div className="min-w-52">
          <div className="h-2 rounded-full bg-[#dcefe9]">
            <div
              className="h-2 rounded-full bg-accent transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-right text-xs uppercase tracking-[0.25em] text-slate-500">
            Step {step + 1} of {steps.length}
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        {steps.map((item, index) => (
          <div
            key={item.id}
            className={`rounded-full px-4 py-2 text-sm ${
              index === step
                ? "bg-accent text-white"
                : "border border-[#d7ebe4] bg-[#f4fbf8] text-slate-600"
            }`}
          >
            {item.label}
          </div>
        ))}
      </div>

      {step === 0 ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Full Name</span>
            <input
              className={inputClassName(Boolean(errors.fullName))}
              value={payload.fullName}
              disabled={isLocked("fullName")}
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
              disabled={isLocked("email")}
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
            <span className="text-sm font-medium text-slate-700">Date of Birth</span>
            <input
              type="date"
              className={inputClassName(Boolean(errors.dateOfBirth))}
              value={payload.dateOfBirth}
              onChange={(event) => updateField("dateOfBirth", event.target.value)}
            />
            <FieldError message={errors.dateOfBirth} />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">City</span>
            <input
              className={inputClassName(Boolean(errors.city))}
              value={payload.city}
              onChange={(event) => updateField("city", event.target.value)}
            />
            <FieldError message={errors.city} />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">State</span>
            <input
              className={inputClassName(Boolean(errors.state))}
              value={payload.state}
              onChange={(event) => updateField("state", event.target.value)}
            />
            <FieldError message={errors.state} />
          </label>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Service Line</span>
            <select
              className={inputClassName(Boolean(errors.serviceLine))}
              value={payload.serviceLine}
              onChange={(event) =>
                updateChoiceField("serviceLine", "serviceLineOther", event.target.value)
              }
            >
              <option value="">Select a service line</option>
              {intakeServiceLines.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <FieldError message={errors.serviceLine} />
            {payload.serviceLine === "Other" ? (
              <>
                <input
                  className={inputClassName(Boolean(errors.serviceLineOther))}
                  placeholder="Specify case type"
                  value={payload.serviceLineOther}
                  onChange={(event) => updateField("serviceLineOther", event.target.value)}
                />
                <FieldError message={errors.serviceLineOther} />
              </>
            ) : null}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Focus Area</span>
            <select
              className={inputClassName(Boolean(errors.focusArea))}
              value={payload.focusArea}
              onChange={(event) =>
                updateChoiceField("focusArea", "focusAreaOther", event.target.value)
              }
            >
              <option value="">Select a focus area</option>
              {focusAreas.map((item) => (
                <option key={item.title} value={item.title}>
                  {item.title}
                </option>
              ))}
              <option value="Other">Other</option>
            </select>
            <FieldError message={errors.focusArea} />
            {payload.focusArea === "Other" ? (
              <>
                <input
                  className={inputClassName(Boolean(errors.focusAreaOther))}
                  placeholder="Specify focus area"
                  value={payload.focusAreaOther}
                  onChange={(event) => updateField("focusAreaOther", event.target.value)}
                />
                <FieldError message={errors.focusAreaOther} />
              </>
            ) : null}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Complaint Category</span>
            <select
              className={inputClassName(Boolean(errors.complaintCategory))}
              value={payload.complaintCategory}
              onChange={(event) =>
                updateChoiceField(
                  "complaintCategory",
                  "complaintCategoryOther",
                  event.target.value,
                )
              }
            >
              <option value="">Select a category</option>
              {complaintCategories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <FieldError message={errors.complaintCategory} />
            {payload.complaintCategory === "Other" ? (
              <>
                <input
                  className={inputClassName(Boolean(errors.complaintCategoryOther))}
                  placeholder="Specify category"
                  value={payload.complaintCategoryOther}
                  onChange={(event) =>
                    updateField("complaintCategoryOther", event.target.value)
                  }
                />
                <FieldError message={errors.complaintCategoryOther} />
              </>
            ) : null}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Diagnosis Date</span>
            <input
              type="date"
              className={inputClassName(Boolean(errors.diagnosisDate))}
              value={payload.diagnosisDate}
              onChange={(event) => updateField("diagnosisDate", event.target.value)}
            />
            <p className="mt-2 text-xs text-slate-500">Optional, if a formal diagnosis date is known.</p>
            <FieldError message={errors.diagnosisDate} />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Preferred Contact Method</span>
            <select
              className={inputClassName(Boolean(errors.preferredContactMethod))}
              value={payload.preferredContactMethod}
              onChange={(event) => updateField("preferredContactMethod", event.target.value)}
            >
              <option value="">Select a method</option>
              {preferredContactMethods.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <FieldError message={errors.preferredContactMethod} />
          </label>

          <label className="block md:col-span-2">
            <span className="text-sm font-medium text-slate-700">Primary Symptoms or Complaint</span>
            <textarea
              rows={5}
              className={inputClassName(Boolean(errors.symptoms))}
              value={payload.symptoms}
              onChange={(event) => updateField("symptoms", event.target.value)}
            />
            <FieldError message={errors.symptoms} />
          </label>

          <label className="block md:col-span-2">
            <span className="text-sm font-medium text-slate-700">Supporting Details</span>
            <textarea
              rows={4}
              className={inputClassName(Boolean(errors.supportingDetails))}
              value={payload.supportingDetails}
              onChange={(event) => updateField("supportingDetails", event.target.value)}
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">How did you hear about us?</span>
            <select
              className={inputClassName(Boolean(errors.marketingSource))}
              value={payload.marketingSource}
              onChange={(event) => updateField("marketingSource", event.target.value)}
            >
              <option value="">Select a source</option>
              {marketingSources.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <FieldError message={errors.marketingSource} />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Supporting Files</span>
            <input
              type="file"
              multiple
              className={inputClassName(false)}
              onChange={(event) => handleFiles(event.target.files)}
            />
            <p className="mt-2 text-xs text-slate-500">
              You may attach supporting records or related documents if needed.
            </p>
            {payload.fileNames.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {payload.fileNames.map((name) => (
                  <span
                    key={name}
                    className="rounded-full border border-[#d7ebe4] bg-[#f4fbf8] px-3 py-1 text-xs text-slate-600"
                  >
                    {name}
                  </span>
                ))}
              </div>
            ) : null}
          </label>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="mt-8 grid gap-6">
          <div className="rounded-[1.5rem] border border-[#d8ebe4] bg-[#f3fbf8] p-5">
            <p className="text-sm leading-7 text-slate-700">
              By submitting this form, the patient consents to be contacted by SYRI Research
              for intake review, eligibility discussion, and status follow-up related to this
              submission.
            </p>
          </div>

          <label className="flex items-start gap-3 rounded-[1.5rem] border border-[#d8ebe4] bg-white/95 p-5">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 accent-[#1b7b6d]"
              checked={payload.consentToContact}
              onChange={(event) => updateField("consentToContact", event.target.checked)}
            />
            <span className="text-sm leading-7 text-slate-700">
              I consent to being contacted by SYRI Research regarding this intake submission.
            </span>
          </label>
          <FieldError message={errors.consentToContact} />

          <label className="flex items-start gap-3 rounded-[1.5rem] border border-[#d8ebe4] bg-white/95 p-5">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 accent-[#1b7b6d]"
              checked={payload.acceptPrivacy}
              onChange={(event) => updateField("acceptPrivacy", event.target.checked)}
            />
            <span className="text-sm leading-7 text-slate-700">
              I acknowledge the privacy and data handling terms for this intake request.
            </span>
          </label>
          <FieldError message={errors.acceptPrivacy} />
        </div>
      ) : null}

      {serverError ? <p className="mt-6 text-sm text-rose-600">{serverError}</p> : null}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#d9ece5] pt-6">
        <button
          type="button"
          onClick={previousStep}
          disabled={step === 0 || submitting}
          className="brand-button-secondary px-5 py-3 text-sm font-semibold disabled:opacity-50"
        >
          Back
        </button>

        {step < steps.length - 1 ? (
          <button
            type="button"
            onClick={nextStep}
            className="brand-button-primary px-6 py-3 text-sm font-semibold"
          >
            Continue
          </button>
        ) : (
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="brand-button-primary px-6 py-3 text-sm font-semibold"
            >
            {submitting ? "Submitting..." : submitLabel}
          </button>
        )}
      </div>
    </section>
  );
}
