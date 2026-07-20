"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";

export function CrmResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      setSubmitting(true);
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message || "Unable to reset password.");
      }

      router.push("/login");
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error ? submissionError.message : "Unable to reset password.",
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
        <h1 className="title-accent mt-4 font-display text-4xl">Set a new password.</h1>
      </div>

      <label className="mt-8 block">
        <span className="text-sm font-medium text-slate-700">New Password</span>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
        />
      </label>

      {error ? <p className="mt-5 text-sm text-rose-600">{error}</p> : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="brand-button-primary px-6 py-3 text-sm font-semibold"
        >
          {submitting ? "Saving..." : "Reset Password"}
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
