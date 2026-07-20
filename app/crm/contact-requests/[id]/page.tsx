import Link from "next/link";
import { redirect } from "next/navigation";
import { CrmShell } from "@/components/crm-shell";
import { requireCrmSession } from "@/lib/auth";
import { getCrmAccessProfile, getCrmLandingRoute, hasCrmFeature } from "@/lib/crm-access";
import { contactRequestStatuses } from "@/lib/crm";
import { getContactRequestById, hasPatientAccessByEmail } from "@/lib/crm-store";
import { CrmActivityTimeline } from "@/components/crm-activity-timeline";
import { CrmEmptyState } from "@/components/crm-empty-state";
import { CrmPriorityBadge } from "@/components/crm-priority-badge";
import { CrmWorkflowForm } from "@/components/crm-workflow-form";
import { CrmPermissionNotice } from "@/components/crm-permission-notice";
import { CrmNoteForm } from "@/components/crm-note-form";
import { CrmResponseForm } from "@/components/crm-response-form";
import { CrmStatusBadge } from "@/components/crm-status-badge";

export const dynamic = "force-dynamic";

export default async function ContactRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireCrmSession();
  const accessProfile = await getCrmAccessProfile(session);
  if (!hasCrmFeature(accessProfile, "contacts")) {
    redirect(getCrmLandingRoute(accessProfile));
  }
  const { id } = await params;
  const { record, notes, activities, emailDispatches, staff } = await getContactRequestById(Number(id));
  const canEditWorkflow = accessProfile.isAdmin;
  const canRespond = accessProfile.isAdmin || record.assignedStaffUserId === session.userId;
  const canAddNotes = ["admin", "staff"].includes(accessProfile.role);
  const canSwitchToPatient = await hasPatientAccessByEmail(session.email);

  return (
    <CrmShell
      eyebrow="Contact Request"
      title={record.fullName}
      description="Review ownership, communication history, response notes, and workflow details for this inquiry."
      session={session}
      allowedFeatures={accessProfile.crmFeatures}
      canManageStaff={accessProfile.isAdmin}
      canSwitchToPatient={canSwitchToPatient}
      headerActions={
        <Link
          href="/crm/contact-requests"
          className="rounded-full border border-accent/30 px-5 py-3 text-sm font-semibold text-accent transition hover:bg-accent/10"
        >
          Back to Contacts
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
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Topic</p>
                <p className="mt-2 text-slate-700">{record.topic}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Source</p>
                <p className="mt-2 text-slate-700">{record.leadSource}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Category</p>
                <p className="mt-2 text-slate-700">{record.categoryTag || "Not tagged"}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Follow-Up</p>
                <p className="mt-2 text-slate-700">{record.preferredContactMethod}</p>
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

            <div className="mt-8 border-t border-slate-200 pt-8">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Next Action</p>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-8 text-slate-700">
                {record.nextAction || "No next action has been defined."}
              </p>
            </div>

            {record.closedReason ? (
              <div className="mt-8 border-t border-slate-200 pt-8">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Closed Reason</p>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-8 text-slate-700">
                  {record.closedReason}
                </p>
              </div>
            ) : null}

            <div className="mt-8 border-t border-slate-200 pt-8">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Message</p>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-8 text-slate-700">
                {record.message}
              </p>
            </div>

            {record.responseSummary ? (
              <div className="mt-8 border-t border-slate-200 pt-8">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Latest Response</p>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-8 text-slate-700">
                  {record.responseSummary}
                </p>
              </div>
            ) : null}
          </section>

          <div className="grid gap-6">
            {canEditWorkflow ? (
              <CrmWorkflowForm
                endpoint={`/api/crm/contact-requests/${record.id}`}
                currentStatus={record.crmStatus}
                currentAssignedStaffUserId={record.assignedStaffUserId}
                currentOwnerStaffUserId={record.ownerStaffUserId}
                currentNextAction={record.nextAction}
                currentDueDate={record.dueDate}
                currentPriorityLevel={record.priorityLevel}
                currentCategoryTag={record.categoryTag}
                currentClosedReason={record.closedReason}
                statuses={contactRequestStatuses}
                staff={staff}
              />
            ) : (
              <CrmPermissionNotice
                title="Workflow"
                body="Only admin users can update workflow, ownership, and follow-up details for contact requests."
              />
            )}
            {canRespond ? (
              <CrmResponseForm
                endpoint={`/api/crm/contact-requests/${record.id}`}
                sendEndpoint={`/api/crm/contact-requests/${record.id}/send-response`}
                defaultSubject={`SYRI Research follow-up regarding your inquiry`}
                recipientEmail={record.email}
                currentResponseSummary={record.responseSummary}
              />
            ) : (
              <CrmPermissionNotice
                title="Response"
                body="Only the assigned staff member or an admin can prepare and send a response for this request."
              />
            )}
            {canAddNotes ? (
              <CrmNoteForm endpoint={`/api/crm/contact-requests/${record.id}/notes`} />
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
                body="Add a note when there is context that should stay inside the CRM."
              />
            )}
          </div>
        </section>

        <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-panel">
          <p className="text-sm uppercase tracking-[0.35em] text-accent">Email History</p>
          <div className="mt-6 grid gap-4">
            {emailDispatches.length ? (
              emailDispatches.map((dispatch) => (
                <article key={dispatch.id} className="rounded-[1.5rem] border border-slate-200 bg-shell p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-semibold text-ink">{dispatch.subject}</p>
                    <p className="text-sm text-slate-500">
                      {new Date(dispatch.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="mt-3 grid gap-2 text-sm text-slate-600 md:grid-cols-2">
                    <p>Recipient: {dispatch.recipient}</p>
                    <p>Status: {dispatch.status}</p>
                    <p>Direction: {dispatch.direction}</p>
                    <p>Type: {dispatch.mailType}</p>
                    <p>Sender: {dispatch.actorName || "System"}</p>
                    <p>Provider ID: {dispatch.providerMessageId || "Not available"}</p>
                  </div>
                  {dispatch.body ? (
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                      {dispatch.body}
                    </p>
                  ) : null}
                  {dispatch.errorMessage ? (
                    <p className="mt-3 text-sm text-rose-600">{dispatch.errorMessage}</p>
                  ) : null}
                </article>
              ))
            ) : (
              <CrmEmptyState
                title="No email activity yet."
                body="Sent responses and automated notifications will be logged here."
              />
            )}
          </div>
        </section>

        <CrmActivityTimeline activities={activities} />
    </CrmShell>
  );
}
