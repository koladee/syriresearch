"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function CrmLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      setSubmitting(true);
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as { message?: string; redirectTo?: string };

      if (!response.ok) {
        throw new Error(data.message || "Unable to sign in.");
      }

      router.push(data.redirectTo || "/crm");
      router.refresh();
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Unable to sign in.");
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
        <h1 className="title-accent mt-4 font-display text-4xl">Sign in.</h1>
      </div>

      <div className="mt-8 grid gap-5">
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

      <div className="mt-5 flex items-center justify-between gap-3 text-sm">
        <Link href="/forgot-password" className="font-medium text-accent hover:underline">
          Forgot password?
        </Link>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="brand-button-primary mt-8 w-full px-6 py-3 text-sm font-semibold"
      >
        {submitting ? "Signing In..." : "Sign In"}
      </button>
    </form>
  );
}
