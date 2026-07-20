"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { EditableCrmFeature } from "@/lib/crm-access-config";
import { allIntakeCategoriesToken } from "@/lib/crm-access-config";

type CrmStaffFormProps = {
  featureOptions: Array<{
    value: EditableCrmFeature;
    label: string;
    description: string;
  }>;
  categoryOptions: string[];
};

const defaultStaffFeatures: EditableCrmFeature[] = ["dashboard", "contacts", "intakes", "patients"];

export function CrmStaffForm({ featureOptions, categoryOptions }: CrmStaffFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("staff");
  const [crmFeatures, setCrmFeatures] = useState<EditableCrmFeature[]>(defaultStaffFeatures);
  const [allowAllCategories, setAllowAllCategories] = useState(true);
  const [intakeCategoryAccess, setIntakeCategoryAccess] = useState<string[]>(categoryOptions);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function toggleFeature(feature: EditableCrmFeature) {
    setCrmFeatures((current) =>
      current.includes(feature) ? current.filter((item) => item !== feature) : [...current, feature],
    );
  }

  function toggleCategory(category: string) {
    setIntakeCategoryAccess((current) =>
      current.includes(category) ? current.filter((item) => item !== category) : [...current, category],
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      setSaving(true);
      const response = await fetch("/api/crm/staff", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          password,
          role,
          crmFeatures,
          intakeCategoryAccess:
            role === "admin"
              ? [allIntakeCategoriesToken]
              : allowAllCategories
                ? [allIntakeCategoriesToken]
                : intakeCategoryAccess,
        }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message || "Unable to create staff user.");
      }

      setFullName("");
      setEmail("");
      setPassword("");
      setRole("staff");
      setCrmFeatures(defaultStaffFeatures);
      setAllowAllCategories(true);
      setIntakeCategoryAccess(categoryOptions);
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to create staff user.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
      <p className="text-sm uppercase tracking-[0.35em] text-accent">Add Staff</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <input
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Full name"
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
        />
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email address"
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
        />
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Temporary password"
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
        />
        <select
          value={role}
          onChange={(event) => {
            const nextRole = event.target.value;
            setRole(nextRole);
            if (nextRole === "admin") {
              setAllowAllCategories(true);
            }
          }}
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
        >
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="mt-6 grid gap-5">
        <div className="rounded-[1.5rem] border border-slate-200 bg-shell p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ink">CRM feature access</p>
              <p className="mt-1 text-sm text-slate-500">
                Choose the CRM areas this staff account can open.
              </p>
            </div>
            {role === "admin" ? (
              <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-accent">
                Full admin access
              </span>
            ) : null}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {featureOptions.map((feature) => (
              <label
                key={feature.value}
                className={`rounded-2xl border px-4 py-3 text-sm transition ${
                  crmFeatures.includes(feature.value)
                    ? "border-accent/35 bg-accent/10"
                    : "border-slate-200 bg-white"
                } ${role === "admin" ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
              >
                <input
                  type="checkbox"
                  checked={role === "admin" ? true : crmFeatures.includes(feature.value)}
                  disabled={role === "admin"}
                  onChange={() => toggleFeature(feature.value)}
                  className="sr-only"
                />
                <p className="font-semibold text-ink">{feature.label}</p>
                <p className="mt-1 text-slate-500">{feature.description}</p>
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-slate-200 bg-shell p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ink">Intake category access</p>
              <p className="mt-1 text-sm text-slate-500">
                Limit intake visibility to selected focus areas when needed.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={role === "admin" || allowAllCategories}
                disabled={role === "admin"}
                onChange={(event) => setAllowAllCategories(event.target.checked)}
              />
              All categories
            </label>
          </div>
          {role !== "admin" && !allowAllCategories ? (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {categoryOptions.map((category) => (
                <label
                  key={category}
                  className={`rounded-2xl border px-4 py-3 text-sm transition ${
                    intakeCategoryAccess.includes(category)
                      ? "border-accent/35 bg-accent/10"
                      : "border-slate-200 bg-white"
                  } cursor-pointer`}
                >
                  <input
                    type="checkbox"
                    checked={intakeCategoryAccess.includes(category)}
                    onChange={() => toggleCategory(category)}
                    className="sr-only"
                  />
                  <span className="font-medium text-ink">{category}</span>
                </label>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              {role === "admin"
                ? "Admin users automatically retain access to every intake category."
                : "This account will be able to review every intake category."}
            </p>
          )}
        </div>
      </div>

      {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}

      <button
        type="submit"
        disabled={saving}
        className="brand-button-primary mt-5 px-5 py-3 text-sm font-semibold"
      >
        {saving ? "Saving..." : "Create Staff User"}
      </button>
    </form>
  );
}
