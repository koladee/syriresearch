"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CrmNoteForm({ endpoint }: { endpoint: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      setSaving(true);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ body }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message || "Unable to save note.");
      }

      setBody("");
      router.refresh();
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Unable to save note.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel"
    >
      <p className="text-sm uppercase tracking-[0.35em] text-accent">Internal Notes</p>
      <textarea
        rows={5}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        className="mt-5 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
        placeholder="Add an internal note for the review team."
      />

      {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}

      <button
        type="submit"
        disabled={saving}
        className="brand-button-secondary mt-5 px-5 py-3 text-sm font-semibold"
      >
        {saving ? "Saving..." : "Add Note"}
      </button>
    </form>
  );
}
