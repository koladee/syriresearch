import Link from "next/link";
import { CrmDashboardFilters } from "@/components/crm-dashboard-filters";
import { CrmEmptyState } from "@/components/crm-empty-state";
import { CrmPagination } from "@/components/crm-pagination";
import { CrmPriorityBadge } from "@/components/crm-priority-badge";
import { CrmShell } from "@/components/crm-shell";
import { CrmStatusBadge } from "@/components/crm-status-badge";
import { requireCrmSession } from "@/lib/auth";
import { getCrmAccessProfile, getCrmLandingRoute, hasCrmFeature } from "@/lib/crm-access";
import { getCrmDashboardData, hasPatientAccessByEmail } from "@/lib/crm-store";
import { complaintCategories, marketingSources } from "@/lib/intake";
import { normalizePage, paginateItems } from "@/lib/pagination";
import { focusAreas } from "@/lib/site-content";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
const pageSize = 10;

export default async function CrmIntakeSubmissionsPage({
  searchParams,
}: {
  searchParams?: Promise<{
    q?: string;
    status?: string;
    priority?: string;
    source?: string;
    category?: string;
    subcategory?: string;
    dateFrom?: string;
    dateTo?: string;
    assigned?: string;
    page?: string;
    sort?: "newest" | "oldest";
  }>;
}) {
  const session = await requireCrmSession();
  const accessProfile = await getCrmAccessProfile(session);
  if (!hasCrmFeature(accessProfile, "intakes")) {
    redirect(getCrmLandingRoute(accessProfile));
  }
  const filters = (await searchParams) || {};
  const canSwitchToPatient = await hasPatientAccessByEmail(session.email);
  const { intakeSubmissions } = await getCrmDashboardData({
    q: filters.q,
    status: filters.status,
    priority: filters.priority,
    source: filters.source,
    category: filters.category,
    subcategory: filters.subcategory,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
    assigned: filters.assigned,
    sort: filters.sort,
    submissionType: "intake_submission",
  }, accessProfile);
  const pagination = paginateItems(intakeSubmissions, normalizePage(filters.page), pageSize);
  const exportParams = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      exportParams.set(key, value);
    }
  }

  exportParams.set("submissionType", "intake_submission");
  const exportHref = `/api/crm/export?${exportParams.toString()}`;

  return (
    <CrmShell
      eyebrow="Intake Queue"
      title="Patient intake submissions"
      description="Focus on structured patient records, symptoms, ownership, and workflow without mixing in other CRM content."
      session={session}
      allowedFeatures={accessProfile.crmFeatures}
      canManageStaff={accessProfile.isAdmin}
      canSwitchToPatient={canSwitchToPatient}
      headerActions={
        <>
          <Link
            href="/crm"
            className="brand-button-secondary px-4 py-2 text-sm font-semibold"
          >
            Dashboard
          </Link>
          {hasCrmFeature(accessProfile, "contacts") ? (
            <Link
              href="/crm/contact-requests"
              className="brand-button-primary px-4 py-2 text-sm font-semibold"
            >
              Contact Queue
            </Link>
          ) : null}
        </>
      }
    >
      <CrmDashboardFilters
        current={{
          q: filters.q || "",
          status: filters.status || "all",
          priority: filters.priority || "all",
          source: filters.source || "all",
          category: filters.category || "all",
          subcategory: filters.subcategory || "all",
          dateFrom: filters.dateFrom || "",
          dateTo: filters.dateTo || "",
          submissionType: "intake_submission",
          assigned: filters.assigned || "all",
          sort: filters.sort || "newest",
        }}
        sourceOptions={marketingSources as unknown as string[]}
        categoryOptions={focusAreas.map((item) => item.title)}
        subcategoryOptions={Array.from(new Set(complaintCategories))}
        exportHref={exportHref}
        basePath="/crm/intake-submissions"
        hideSubmissionType
      />

      <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-panel">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-accent">Queue</p>
            <h2 className="title-accent mt-3 font-display text-3xl">All intake submissions</h2>
          </div>
          <p className="text-sm text-slate-500">{pagination.totalItems} records</p>
        </div>
        <div className="mt-8 grid gap-4">
          {pagination.items.length ? (
            pagination.items.map((submission) => (
              <article
                key={submission.id}
                className="rounded-[1.5rem] border border-slate-200 bg-shell p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">
                      Intake Submission
                    </p>
                    <p className="font-semibold text-ink">{submission.fullName}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {submission.serviceLine} • {submission.focusArea}
                    </p>
                  </div>
                  <div className="text-right text-sm text-slate-500">
                    <div className="mb-2 flex justify-end">
                      <CrmPriorityBadge priority={submission.priorityLevel} />
                    </div>
                    <CrmStatusBadge status={submission.crmStatus} />
                    <p className="mt-2">{new Date(submission.submittedAt).toLocaleString()}</p>
                  </div>
                </div>
                <div className="mt-4 grid gap-2 text-sm text-slate-600 md:grid-cols-2">
                  <p>Email: {submission.email}</p>
                  <p>Phone: {submission.phone}</p>
                  <p>Record ID: {submission.recordId}</p>
                  <p>Complaint: {submission.complaintCategory}</p>
                  <p>Category: {submission.categoryTag || "Not tagged"}</p>
                  <p>Owner: {submission.ownerStaffName || "Unassigned"}</p>
                  <p>Assigned: {submission.assignedStaffName || "Unassigned"}</p>
                  <p>
                    Due: {submission.dueDate ? new Date(submission.dueDate).toLocaleDateString() : "Not set"}
                  </p>
                </div>
                {submission.nextAction ? (
                  <p className="mt-3 text-sm leading-7 text-slate-700">
                    Next action: {submission.nextAction}
                  </p>
                ) : null}
                <p className="mt-4 text-sm leading-7 text-slate-700">{submission.symptoms}</p>
                <div className="mt-5">
                  <Link
                    href={`/crm/intake-submissions/${submission.id}`}
                    className="brand-button-secondary px-4 py-2 text-sm font-semibold"
                  >
                    Open Submission
                  </Link>
                </div>
              </article>
            ))
          ) : (
            <CrmEmptyState
              title="No intake submissions found."
              body="Adjust the filters or wait for new patient intake records to arrive."
            />
          )}
        </div>
        <CrmPagination
          basePath="/crm/intake-submissions"
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          searchParams={{
            q: filters.q,
            status: filters.status,
            priority: filters.priority,
            source: filters.source,
            category: filters.category,
            subcategory: filters.subcategory,
            dateFrom: filters.dateFrom,
            dateTo: filters.dateTo,
            assigned: filters.assigned,
            sort: filters.sort,
          }}
        />
      </section>
    </CrmShell>
  );
}

