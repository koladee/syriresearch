"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type EnrollmentResult = {
  patient: {
    id: number;
    fullName: string;
    email: string;
    hasPassword: boolean;
  };
  portalAccess: {
    email: string;
    loginUrl: string;
    setupUrl: string | null;
    requiresPasswordSetup: boolean;
  } | null;
};

export function CrmPatientForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<EnrollmentResult | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/crm/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message || "Unable to enroll patient.");
      }

      const data = (await response.json()) as EnrollmentResult;
      setResult(data);
      setFullName("");
      setEmail("");
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error ? submissionError.message : "Unable to enroll patient.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
      <p className="text-sm uppercase tracking-[0.35em] text-accent">Enroll Patient</p>
      <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
        <input
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Patient full name"
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
        />
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Patient email address"
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
        />

        {error ? <p className="text-sm text-rose-600">{error}</p> : null}

        <button
          type="submit"
          disabled={saving}
          className="brand-button-primary px-5 py-3 text-sm font-semibold"
        >
          {saving ? "Saving..." : "Enroll Patient"}
        </button>
      </form>

      {result ? (
        <div className="mt-6 rounded-[1.5rem] border border-[#d7ebe4] bg-[linear-gradient(180deg,#ffffff_0%,#f7fcfa_100%)] p-5">
          <p className="text-sm font-semibold text-ink">{result.patient.fullName}</p>
          <p className="mt-1 text-sm text-slate-600">{result.patient.email}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href={`/crm/patients/${result.patient.id}/intake`}
              className="brand-button-primary px-4 py-2 text-sm font-semibold"
            >
              Create Intake
            </Link>
            {result.portalAccess?.setupUrl ? (
              <Link
                href={result.portalAccess.setupUrl}
                className="brand-button-secondary px-4 py-2 text-sm font-semibold"
              >
                Open Setup Link
              </Link>
            ) : result.portalAccess?.loginUrl ? (
              <Link
                href={result.portalAccess.loginUrl}
                className="brand-button-secondary px-4 py-2 text-sm font-semibold"
              >
                Open Login
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
