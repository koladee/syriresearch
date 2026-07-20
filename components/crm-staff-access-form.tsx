"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { EditableCrmFeature } from "@/lib/crm-access-config";
import { allIntakeCategoriesToken } from "@/lib/crm-access-config";

type CrmStaffAccessFormProps = {
  member: {
    id: number;
    fullName: string;
    email: string;
    role: string;
    crmFeatures: EditableCrmFeature[];
    intakeCategoryAccess: string[];
    lastLoginAt: string | null;
  };
  featureOptions: Array<{
    value: EditableCrmFeature;
    label: string;
    description: string;
  }>;
  categoryOptions: string[];
};

export function CrmStaffAccessForm({
  member,
  featureOptions,
  categoryOptions,
}: CrmStaffAccessFormProps) {
  const router = useRouter();
  const [role, setRole] = useState(member.role);
  const [crmFeatures, setCrmFeatures] = useState<EditableCrmFeature[]>(member.crmFeatures);
  const [allowAllCategories, setAllowAllCategories] = useState(
    member.role === "admin" || member.intakeCategoryAccess.includes(allIntakeCategoriesToken),
  );
  const [intakeCategoryAccess, setIntakeCategoryAccess] = useState<string[]>(
    member.intakeCategoryAccess.includes(allIntakeCategoriesToken)
      ? categoryOptions
      : member.intakeCategoryAccess,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedFeatureLabels = useMemo(
    () =>
      featureOptions
        .filter((feature) => (role === "admin" ? true : crmFeatures.includes(feature.value)))
        .map((feature) => feature.label),
    [crmFeatures, featureOptions, role],
  );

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

  async function handleSave() {
    setError("");
    setSuccess("");

    try {
      setSaving(true);
      const response = await fetch(`/api/crm/staff/${member.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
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
        throw new Error(data.message || "Unable to update staff access.");
      }

      setSuccess("Access updated.");
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to update staff access.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="rounded-[1.5rem] border border-slate-200 bg-shell p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-ink">{member.fullName}</p>
          <p className="mt-1 text-sm text-slate-500">{member.email}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-accent">{role}</p>
          <p className="mt-1 text-xs text-slate-500">
            {member.lastLoginAt
              ? `Last login ${new Date(member.lastLoginAt).toLocaleString()}`
              : "No login yet"}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[0.32fr_0.68fr]">
        <div className="space-y-3">
          <label className="grid gap-2 text-sm">
            <span className="font-semibold text-ink">Role</span>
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
          </label>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            <p className="font-semibold text-ink">Enabled modules</p>
            <p className="mt-2">{selectedFeatureLabels.join(", ") || "No module selected yet."}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            <p className="font-semibold text-ink">Intake access</p>
            <p className="mt-2">
              {role === "admin" || allowAllCategories
                ? "All intake categories"
                : `${intakeCategoryAccess.length} selected ${
                    intakeCategoryAccess.length === 1 ? "category" : "categories"
                  }`}
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-ink">CRM features</p>
                <p className="mt-1 text-sm text-slate-500">Control which modules appear in the CRM shell.</p>
              </div>
              {role === "admin" ? (
                <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-accent">
                  All features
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
                      : "border-slate-200 bg-shell"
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

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-ink">Intake categories</p>
                <p className="mt-1 text-sm text-slate-500">Limit which intake focus areas this staff member can open.</p>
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
                        : "border-slate-200 bg-shell"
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
                  ? "Admin users automatically keep access to every intake category."
                  : "This account can open intake records from every focus area."}
              </p>
            )}
          </div>
        </div>
      </div>

      {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}
      {success ? <p className="mt-4 text-sm text-emerald-700">{success}</p> : null}

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="brand-button-primary px-5 py-3 text-sm font-semibold"
        >
          {saving ? "Saving..." : "Save Access"}
        </button>
      </div>
    </article>
  );
}
