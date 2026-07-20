"use client";

import { useState } from "react";

export function CrmChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      setSubmitting(true);
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message || "Unable to change password.");
      }

      setCurrentPassword("");
      setNewPassword("");
      setSuccess("Password updated.");
    } catch (submissionError) {
      setError(
        submissionError instanceof Error ? submissionError.message : "Unable to change password.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel"
    >
      <p className="text-sm uppercase tracking-[0.35em] text-accent">Account Security</p>
      <div className="mt-6 grid gap-5">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Current Password</span>
          <input
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">New Password</span>
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
          />
        </label>
      </div>

      {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}
      {success ? <p className="mt-4 text-sm text-emerald-600">{success}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="brand-button-primary mt-6 px-5 py-3 text-sm font-semibold"
      >
        {submitting ? "Saving..." : "Change Password"}
      </button>
    </form>
  );
}
