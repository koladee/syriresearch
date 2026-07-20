"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AuthSwitchButton({
  target,
  label,
}: {
  target: "crm" | "patient";
  label: string;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function handleSwitch() {
    try {
      setSubmitting(true);
      const response = await fetch("/api/auth/switch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ target }),
      });
      const data = (await response.json()) as { message?: string; redirectTo?: string };

      if (!response.ok) {
        throw new Error(data.message || "Unable to switch account.");
      }

      router.push(data.redirectTo || (target === "crm" ? "/crm" : "/patient/dashboard"));
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleSwitch}
      disabled={submitting}
      className="brand-button-inverse px-4 py-2 text-sm font-semibold"
    >
      {submitting ? "Switching..." : label}
    </button>
  );
}
