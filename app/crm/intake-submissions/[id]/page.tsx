import Link from "next/link";
import { redirect } from "next/navigation";
import { CrmShell } from "@/components/crm-shell";
import { requireCrmSession } from "@/lib/auth";
import {
  canAccessIntakeCategory,
  getCrmAccessProfile,
  getCrmLandingRoute,
  hasCrmFeature,
} from "@/lib/crm-access";
import { intakeSubmissionStatuses } from "@/lib/crm";
import { getIntakeSubmissionById, hasPatientAccessByEmail } from "@/lib/crm-store";
import { CrmActivityTimeline } from "@/components/crm-activity-timeline";
import { CrmEmptyState } from "@/components/crm-empty-state";
import { CrmPriorityBadge } from "@/components/crm-priority-badge";
import { CrmWorkflowForm } from "@/components/crm-workflow-form";
import { CrmPermissionNotice } from "@/components/crm-permission-notice";
import { CrmNoteForm } from "@/components/crm-note-form";
import { CrmStatusBadge } from "@/components/crm-status-badge";

export const dynamic = "force-dynamic";

export default async function IntakeSubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireCrmSession();
  const accessProfile = await getCrmAccessProfile(session);
  if (!hasCrmFeature(accessProfile, "intakes")) {
    redirect(getCrmLandingRoute(accessProfile));
  }
  const { id } = await params;
  const { record, notes, activities, staff } = await getIntakeSubmissionById(Number(id));
  if (!canAccessIntakeCategory(accessProfile, record.focusArea)) {
    redirect(getCrmLandingRoute(accessProfile));
  }
  const canEditWorkflow = accessProfile.isAdmin;
  const canAddNotes = ["admin", "staff"].includes(accessProfile.role);
  const canSwitchToPatient = await hasPatientAccessByEmail(session.email);

  return (
    <CrmShell
      eyebrow="Intake Submission"
      title={record.fullName}
      description="Review patient intake details, assignment, internal notes, and workflow progress in one record view."
      session={session}
      allowedFeatures={accessProfile.crmFeatures}
      canManageStaff={accessProfile.isAdmin}
      canSwitchToPatient={canSwitchToPatient}
      headerActions={
        <Link
          href="/crm/intake-submissions"
          className="brand-button-secondary px-5 py-3 text-sm font-semibold"
        >
          Back to Intakes
        </Link>
      }
    >
        <div className="mt-8 grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-panel">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Record ID</p>
                <p className="mt-2 font-semibold text-ink">{record.recordId}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Status</p>
                <div className="mt-2">
                  <CrmStatusBadge status={record.crmStatus} />
                </div>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Priority</p>
                <div className="mt-2">
                  <CrmPriorityBadge priority={record.priorityLevel} />
                </div>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Email</p>
                <p className="mt-2 text-slate-700">{record.email}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Phone</p>
                <p className="mt-2 text-slate-700">{record.phone}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Date of Birth</p>
                <p className="mt-2 text-slate-700">{record.dateOfBirth || "Not provided"}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Diagnosis Date</p>
                <p className="mt-2 text-slate-700">{record.diagnosisDate || "Not provided"}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Service Line</p>
                <p className="mt-2 text-slate-700">{record.serviceLine}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Source</p>
                <p className="mt-2 text-slate-700">{record.leadSource}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Focus Area</p>
                <p className="mt-2 text-slate-700">{record.focusArea}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Complaint</p>
                <p className="mt-2 text-slate-700">{record.complaintCategory}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Category</p>
                <p className="mt-2 text-slate-700">{record.categoryTag || "Not tagged"}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Owner</p>
                <p className="mt-2 text-slate-700">{record.ownerStaffName || "Unassigned"}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Assigned Staff</p>
                <p className="mt-2 text-slate-700">{record.assignedStaffName || "Unassigned"}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Location</p>
                <p className="mt-2 text-slate-700">{record.city}, {record.state}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Submitted</p>
                <p className="mt-2 text-slate-700">{new Date(record.submittedAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Due Date</p>
                <p className="mt-2 text-slate-700">
                  {record.dueDate ? new Date(record.dueDate).toLocaleDateString() : "Not set"}
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-8 border-t border-slate-200 pt-8">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Next Action</p>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-8 text-slate-700">
                  {record.nextAction || "No next action has been defined."}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Symptoms</p>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-8 text-slate-700">
                  {record.symptoms}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Supporting Details</p>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-8 text-slate-700">
                  {record.supportingDetails}
                </p>
              </div>
              {record.closedReason ? (
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Closed Reason</p>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-8 text-slate-700">
                    {record.closedReason}
                  </p>
                </div>
              ) : null}
            </div>
          </section>

          <div className="grid gap-6">
            {canEditWorkflow ? (
              <CrmWorkflowForm
                endpoint={`/api/crm/intake-submissions/${record.id}`}
                currentStatus={record.crmStatus}
                currentAssignedStaffUserId={record.assignedStaffUserId}
                currentOwnerStaffUserId={record.ownerStaffUserId}
                currentNextAction={record.nextAction}
                currentDueDate={record.dueDate}
                currentPriorityLevel={record.priorityLevel}
                currentCategoryTag={record.categoryTag}
                currentClosedReason={record.closedReason}
                statuses={intakeSubmissionStatuses}
                staff={staff}
              />
            ) : (
              <CrmPermissionNotice
                title="Workflow"
                body="Only admin users can update workflow, ownership, and follow-up details for intake submissions."
              />
            )}
            {canAddNotes ? (
              <CrmNoteForm endpoint={`/api/crm/intake-submissions/${record.id}/notes`} />
            ) : (
              <CrmPermissionNotice
                title="Notes"
                body="Your account does not have permission to add internal notes."
              />
            )}
          </div>
        </div>

        <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-panel">
          <p className="text-sm uppercase tracking-[0.35em] text-accent">Notes</p>
          <div className="mt-6 grid gap-4">
            {notes.length ? (
              notes.map((note) => (
                <article key={note.id} className="rounded-[1.5rem] border border-slate-200 bg-shell p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-semibold text-ink">{note.authorName}</p>
                    <p className="text-sm text-slate-500">{new Date(note.createdAt).toLocaleString()}</p>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">{note.body}</p>
                </article>
              ))
            ) : (
              <CrmEmptyState
                title="No internal notes yet."
                body="Add notes here for internal handling, clinical coordination, or follow-up context."
              />
            )}
          </div>
        </section>

        <CrmActivityTimeline activities={activities} />
    </CrmShell>
  );
}
