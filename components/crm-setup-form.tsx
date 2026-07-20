"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CrmSetupForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      setSubmitting(true);
      const response = await fetch("/api/auth/setup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fullName, email, password }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message || "Unable to complete setup.");
      }

      router.push("/crm");
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error ? submissionError.message : "Unable to complete setup.",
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
        <p className="eyebrow-accent text-sm uppercase tracking-[0.35em]">CRM Setup</p>
        <h1 className="title-accent mt-4 font-display text-4xl">Create the first admin account.</h1>
      </div>

      <div className="mt-8 grid gap-5">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Full Name</span>
          <input
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Email Address</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
          />
        </label>
      </div>

      {error ? <p className="mt-5 text-sm text-rose-600">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="brand-button-primary mt-8 w-full px-6 py-3 text-sm font-semibold"
      >
        {submitting ? "Saving..." : "Create Admin Account"}
      </button>
    </form>
  );
}
