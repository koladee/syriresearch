"use client";

import Link from "next/link";
import { useState } from "react";

export function CrmForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [previewResetUrl, setPreviewResetUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setPreviewResetUrl(null);

    try {
      setSubmitting(true);
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { message?: string; previewResetUrl?: string | null };

      if (!response.ok) {
        throw new Error(data.message || "Unable to process reset request.");
      }

      setSuccess("If the account exists, a reset link has been sent.");
      setPreviewResetUrl(data.previewResetUrl || null);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to process reset request.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-panel sm:p-10"
    >
      <div>
        <p className="eyebrow-accent text-sm uppercase tracking-[0.35em]">Account Access</p>
        <h1 className="title-accent mt-4 font-display text-4xl">Reset your password.</h1>
      </div>

      <label className="mt-8 block">
        <span className="text-sm font-medium text-slate-700">Email Address</span>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
        />
      </label>

      {error ? <p className="mt-5 text-sm text-rose-600">{error}</p> : null}
      {success ? <p className="mt-5 text-sm text-emerald-600">{success}</p> : null}
      {previewResetUrl ? (
        <p className="mt-4 text-sm text-slate-600">
          <Link href={previewResetUrl} className="font-semibold text-accent hover:underline">
            Open setup link
          </Link>
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="brand-button-primary px-6 py-3 text-sm font-semibold"
        >
          {submitting ? "Sending..." : "Send Reset Link"}
        </button>
        <Link
          href="/login"
          className="brand-button-secondary px-6 py-3 text-sm font-semibold"
        >
          Back to Login
        </Link>
      </div>
    </form>
  );
}
