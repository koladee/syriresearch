"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CrmLogoutButton() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function handleLogout() {
    try {
      setSubmitting(true);
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={submitting}
      className="brand-button-inverse px-4 py-2 text-sm font-semibold"
    >
      {submitting ? "Signing Out..." : "Sign Out"}
    </button>
  );
}
