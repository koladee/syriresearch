import Link from "next/link";
import { CrmEmptyState } from "@/components/crm-empty-state";
import { CrmPriorityBadge } from "@/components/crm-priority-badge";
import { CrmShell } from "@/components/crm-shell";
import { CrmStatusBadge } from "@/components/crm-status-badge";
import { requireCrmSession } from "@/lib/auth";
import { getCrmAccessProfile, getCrmLandingRoute, hasCrmFeature } from "@/lib/crm-access";
import { getCrmDashboardData, hasPatientAccessByEmail } from "@/lib/crm-store";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CrmPage() {
  const session = await requireCrmSession();
  const accessProfile = await getCrmAccessProfile(session);
  if (!hasCrmFeature(accessProfile, "dashboard")) {
    redirect(getCrmLandingRoute(accessProfile));
  }
  const { contactRequests, intakeSubmissions, summary } = await getCrmDashboardData({
    sort: "newest",
  }, accessProfile);
  const totalSubmissions = contactRequests.length + intakeSubmissions.length;
  const canSwitchToPatient = await hasPatientAccessByEmail(session.email);
  const recentContacts = contactRequests.slice(0, 4);
  const recentIntakes = intakeSubmissions.slice(0, 4);

  return (
    <CrmShell
      eyebrow="CRM Overview"
      title="Submission dashboard"
      description="Track contact requests, intake submissions, and follow-up workload from a focused CRM dashboard."
      session={session}
      allowedFeatures={accessProfile.crmFeatures}
      canManageStaff={accessProfile.isAdmin}
      canSwitchToPatient={canSwitchToPatient}
      headerActions={
        <>
          {hasCrmFeature(accessProfile, "contacts") ? (
            <Link
              href="/crm/contact-requests"
              className="brand-button-secondary px-4 py-2 text-sm font-semibold"
            >
              Review Contacts
            </Link>
          ) : null}
          {hasCrmFeature(accessProfile, "intakes") ? (
            <Link
              href="/crm/intake-submissions"
              className="brand-button-primary px-4 py-2 text-sm font-semibold"
            >
              Review Intakes
            </Link>
          ) : null}
        </>
      }
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
        <section className="rounded-[1.75rem] border border-[#d7ebe4] bg-[linear-gradient(180deg,#ffffff_0%,#f7fcfa_100%)] p-6 shadow-[0_18px_40px_rgba(12,50,41,0.07)]">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Total Records</p>
          <p className="title-accent mt-4 font-display text-4xl">{totalSubmissions}</p>
        </section>
        <section className="rounded-[1.75rem] border border-[#d7ebe4] bg-[linear-gradient(180deg,#ffffff_0%,#f7fcfa_100%)] p-6 shadow-[0_18px_40px_rgba(12,50,41,0.07)]">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Contact Requests</p>
          <p className="title-accent mt-4 font-display text-4xl">{contactRequests.length}</p>
        </section>
        <section className="rounded-[1.75rem] border border-[#d7ebe4] bg-[linear-gradient(180deg,#ffffff_0%,#f7fcfa_100%)] p-6 shadow-[0_18px_40px_rgba(12,50,41,0.07)]">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Intake Submissions</p>
          <p className="title-accent mt-4 font-display text-4xl">{intakeSubmissions.length}</p>
        </section>
        <section className="rounded-[1.75rem] border border-[#d7ebe4] bg-[linear-gradient(180deg,#ffffff_0%,#f7fcfa_100%)] p-6 shadow-[0_18px_40px_rgba(12,50,41,0.07)]">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Overdue</p>
          <p className="title-accent mt-4 font-display text-4xl">{summary.overdueCount}</p>
        </section>
        <section className="rounded-[1.75rem] border border-[#d7ebe4] bg-[linear-gradient(180deg,#ffffff_0%,#f7fcfa_100%)] p-6 shadow-[0_18px_40px_rgba(12,50,41,0.07)]">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Unassigned</p>
          <p className="title-accent mt-4 font-display text-4xl">{summary.unassignedCount}</p>
        </section>
      </div>

      <div className="mt-8 grid gap-8 xl:grid-cols-2">
        <section className="rounded-[2rem] border border-[#d7ebe4] bg-[linear-gradient(180deg,#ffffff_0%,#f7fcfa_100%)] p-8 shadow-[0_18px_50px_rgba(12,50,41,0.08)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-accent">Recent Contacts</p>
              <h2 className="title-accent mt-3 font-display text-3xl">Newest contact requests</h2>
            </div>
            <Link
              href="/crm/contact-requests"
              className="text-sm font-semibold text-accent transition hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="mt-6 grid gap-4">
            {recentContacts.length ? (
              recentContacts.map((request) => (
                <article
                  key={request.id}
                  className="rounded-[1.5rem] border border-[#dbece6] bg-[#fbfefd] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">{request.fullName}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {request.topic} • {request.email}
                      </p>
                    </div>
                    <div className="text-right">
                      <CrmStatusBadge status={request.crmStatus} />
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-slate-600">
                    Submitted {new Date(request.submittedAt).toLocaleString()}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <CrmPriorityBadge priority={request.priorityLevel} />
                    <Link
                      href={`/crm/contact-requests/${request.id}`}
                      className="text-sm font-semibold text-accent transition hover:underline"
                    >
                      Open
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <CrmEmptyState
                title="No contact requests yet."
                body="New website inquiries will appear here once they are submitted."
              />
            )}
          </div>
        </section>

        <section className="rounded-[2rem] border border-[#d7ebe4] bg-[linear-gradient(180deg,#ffffff_0%,#f7fcfa_100%)] p-8 shadow-[0_18px_50px_rgba(12,50,41,0.08)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-accent">Recent Intakes</p>
              <h2 className="title-accent mt-3 font-display text-3xl">Newest intake submissions</h2>
            </div>
            <Link
              href="/crm/intake-submissions"
              className="text-sm font-semibold text-accent transition hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="mt-6 grid gap-4">
            {recentIntakes.length ? (
              recentIntakes.map((submission) => (
                <article
                  key={submission.id}
                  className="rounded-[1.5rem] border border-[#dbece6] bg-[#fbfefd] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">{submission.fullName}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {submission.serviceLine} • {submission.focusArea}
                      </p>
                    </div>
                    <div className="text-right">
                      <CrmStatusBadge status={submission.crmStatus} />
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-slate-600">
                    Submitted {new Date(submission.submittedAt).toLocaleString()}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <CrmPriorityBadge priority={submission.priorityLevel} />
                    <Link
                      href={`/crm/intake-submissions/${submission.id}`}
                      className="text-sm font-semibold text-accent transition hover:underline"
                    >
                      Open
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <CrmEmptyState
                title="No intake submissions yet."
                body="Structured patient intake records will appear here once they are submitted."
              />
            )}
          </div>
        </section>
      </div>
    </CrmShell>
  );
}
