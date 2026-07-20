"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { crmPriorityLevels } from "@/lib/crm";
import type { CrmStaffOption } from "@/lib/crm-store";

type CrmWorkflowFormProps = {
  endpoint: string;
  currentStatus: string;
  currentAssignedStaffUserId: number | null;
  currentOwnerStaffUserId: number | null;
  currentNextAction: string | null;
  currentDueDate: string | null;
  currentPriorityLevel: string;
  currentCategoryTag: string | null;
  currentClosedReason: string | null;
  statuses: readonly string[];
  staff: CrmStaffOption[];
};

export function CrmWorkflowForm({
  endpoint,
  currentStatus,
  currentAssignedStaffUserId,
  currentOwnerStaffUserId,
  currentNextAction,
  currentDueDate,
  currentPriorityLevel,
  currentCategoryTag,
  currentClosedReason,
  statuses,
  staff,
}: CrmWorkflowFormProps) {
  const router = useRouter();
  const [crmStatus, setCrmStatus] = useState(currentStatus);
  const [assignedStaffUserId, setAssignedStaffUserId] = useState(
    currentAssignedStaffUserId ? String(currentAssignedStaffUserId) : "",
  );
  const [ownerStaffUserId, setOwnerStaffUserId] = useState(
    currentOwnerStaffUserId ? String(currentOwnerStaffUserId) : "",
  );
  const [nextAction, setNextAction] = useState(currentNextAction || "");
  const [dueDate, setDueDate] = useState(
    currentDueDate ? new Date(currentDueDate).toISOString().slice(0, 10) : "",
  );
  const [priorityLevel, setPriorityLevel] = useState(currentPriorityLevel);
  const [categoryTag, setCategoryTag] = useState(currentCategoryTag || "");
  const [closedReason, setClosedReason] = useState(currentClosedReason || "");
  const [saving, setSaving] = useState(false);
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
        body: JSON.stringify({
          crmStatus,
          assignedStaffUserId: assignedStaffUserId ? Number(assignedStaffUserId) : null,
          ownerStaffUserId: ownerStaffUserId ? Number(ownerStaffUserId) : null,
          nextAction: nextAction || null,
          dueDate: dueDate || null,
          priorityLevel,
          categoryTag: categoryTag || null,
          closedReason: closedReason || null,
        }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { message?: string };
        throw new Error(data.message || "Unable to update record.");
      }

      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error ? submissionError.message : "Unable to update record.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel"
    >
      <p className="text-sm uppercase tracking-[0.35em] text-accent">Workflow</p>
      <div className="mt-6 grid gap-5">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Status</span>
          <select
            value={crmStatus}
            onChange={(event) => setCrmStatus(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Owner</span>
            <select
              value={ownerStaffUserId}
              onChange={(event) => setOwnerStaffUserId(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
            >
              <option value="">Unassigned</option>
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.fullName}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Assigned Staff</span>
            <select
              value={assignedStaffUserId}
              onChange={(event) => setAssignedStaffUserId(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
            >
              <option value="">Unassigned</option>
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.fullName}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Next Action</span>
          <input
            value={nextAction}
            onChange={(event) => setNextAction(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
            placeholder="Define the next follow-up step."
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Due Date</span>
          <input
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
          />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Priority</span>
            <select
              value={priorityLevel}
              onChange={(event) => setPriorityLevel(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
            >
              {crmPriorityLevels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Category</span>
            <input
              value={categoryTag}
              onChange={(event) => setCategoryTag(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
              placeholder="Define the primary category tag."
            />
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Closed Reason</span>
          <textarea
            rows={4}
            value={closedReason}
            onChange={(event) => setClosedReason(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
            placeholder="Add a reason when the record is resolved or closed."
          />
        </label>
      </div>

      {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}

      <button
        type="submit"
        disabled={saving}
        className="brand-button-primary mt-6 px-5 py-3 text-sm font-semibold"
      >
        {saving ? "Saving..." : "Save Workflow"}
      </button>
    </form>
  );
}
