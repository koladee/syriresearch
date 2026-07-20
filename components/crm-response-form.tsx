"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CrmResponseForm({
  endpoint,
  sendEndpoint,
  defaultSubject,
  recipientEmail,
  currentResponseSummary,
}: {
  endpoint: string;
  sendEndpoint: string;
  defaultSubject: string;
  recipientEmail: string;
  currentResponseSummary: string | null;
}) {
  const router = useRouter();
  const [subject, setSubject] = useState(defaultSubject);
  const [responseSummary, setResponseSummary] = useState(currentResponseSummary || "");
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      setSaving(true);
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ responseSummary }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message || "Unable to save response.");
      }

      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error ? submissionError.message : "Unable to save response.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSendEmail() {
    setError("");

    try {
      setSending(true);
      const response = await fetch(sendEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ subject, body: responseSummary }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message || "Unable to send email response.");
      }

      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to send email response.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel"
    >
      <p className="text-sm uppercase tracking-[0.35em] text-accent">Response Log</p>
      <p className="mt-3 text-sm text-slate-500">Recipient: {recipientEmail}</p>
      <input
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
        className="mt-5 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
        placeholder="Email subject"
      />
      <textarea
        rows={6}
        value={responseSummary}
        onChange={(event) => setResponseSummary(event.target.value)}
        className="mt-5 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
        placeholder="Record the response sent to the contact request."
      />

      {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving}
          className="brand-button-secondary px-5 py-3 text-sm font-semibold"
        >
          {saving ? "Saving..." : "Save Draft"}
        </button>
        <button
          type="button"
          onClick={handleSendEmail}
          disabled={sending}
          className="brand-button-primary px-5 py-3 text-sm font-semibold"
        >
          {sending ? "Sending..." : "Send Email Response"}
        </button>
      </div>
    </form>
  );
}
