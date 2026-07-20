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
import { normalizePage, paginateItems } from "@/lib/pagination";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
const pageSize = 10;

export default async function CrmContactRequestsPage({
  searchParams,
}: {
  searchParams?: Promise<{
    q?: string;
    status?: string;
    priority?: string;
    source?: string;
    dateFrom?: string;
    dateTo?: string;
    assigned?: string;
    page?: string;
    sort?: "newest" | "oldest";
  }>;
}) {
  const session = await requireCrmSession();
  const accessProfile = await getCrmAccessProfile(session);
  if (!hasCrmFeature(accessProfile, "contacts")) {
    redirect(getCrmLandingRoute(accessProfile));
  }
  const filters = (await searchParams) || {};
  const canSwitchToPatient = await hasPatientAccessByEmail(session.email);
  const { contactRequests } = await getCrmDashboardData({
    q: filters.q,
    status: filters.status,
    priority: filters.priority,
    source: filters.source,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
    assigned: filters.assigned,
    sort: filters.sort,
    submissionType: "contact_request",
  }, accessProfile);
  const pagination = paginateItems(contactRequests, normalizePage(filters.page), pageSize);
  const exportParams = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      exportParams.set(key, value);
    }
  }

  exportParams.set("submissionType", "contact_request");
  const exportHref = `/api/crm/export?${exportParams.toString()}`;

  return (
    <CrmShell
      eyebrow="Contact Requests"
      title="Website inquiries"
      description="Review incoming messages, assignment status, and response readiness without loading the full CRM at once."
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
          {hasCrmFeature(accessProfile, "intakes") ? (
            <Link
              href="/crm/intake-submissions"
              className="brand-button-primary px-4 py-2 text-sm font-semibold"
            >
              Intake Queue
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
          dateFrom: filters.dateFrom || "",
          dateTo: filters.dateTo || "",
          submissionType: "contact_request",
          assigned: filters.assigned || "all",
          sort: filters.sort || "newest",
        }}
        sourceOptions={["Website Contact Form"]}
        exportHref={exportHref}
        basePath="/crm/contact-requests"
        hideSubmissionType
      />

      <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-panel">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-accent">Queue</p>
            <h2 className="title-accent mt-3 font-display text-3xl">All contact requests</h2>
          </div>
          <p className="text-sm text-slate-500">{pagination.totalItems} records</p>
        </div>
        <div className="mt-8 grid gap-4">
          {pagination.items.length ? (
            pagination.items.map((request) => (
              <article
                key={request.id}
                className="rounded-[1.5rem] border border-slate-200 bg-shell p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">
                      Contact Request
                    </p>
                    <p className="font-semibold text-ink">{request.fullName}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {request.topic} • {request.preferredContactMethod}
                    </p>
                  </div>
                  <div className="text-right text-sm text-slate-500">
                    <div className="mb-2 flex justify-end">
                      <CrmPriorityBadge priority={request.priorityLevel} />
                    </div>
                    <CrmStatusBadge status={request.crmStatus} />
                    <p className="mt-2">{new Date(request.submittedAt).toLocaleString()}</p>
                  </div>
                </div>
                <div className="mt-4 grid gap-2 text-sm text-slate-600 md:grid-cols-2">
                  <p>Email: {request.email}</p>
                  <p>Phone: {request.phone}</p>
                  <p>Record ID: {request.recordId}</p>
                  <p>Category: {request.categoryTag || "Not tagged"}</p>
                  <p>Owner: {request.ownerStaffName || "Unassigned"}</p>
                  <p>Assigned: {request.assignedStaffName || "Unassigned"}</p>
                  <p>Source: {request.leadSource}</p>
                  <p>
                    Due: {request.dueDate ? new Date(request.dueDate).toLocaleDateString() : "Not set"}
                  </p>
                </div>
                {request.nextAction ? (
                  <p className="mt-3 text-sm leading-7 text-slate-700">
                    Next action: {request.nextAction}
                  </p>
                ) : null}
                <p className="mt-4 text-sm leading-7 text-slate-700">{request.message}</p>
                <div className="mt-5">
                  <Link
                    href={`/crm/contact-requests/${request.id}`}
                    className="brand-button-secondary px-4 py-2 text-sm font-semibold"
                  >
                    Open Request
                  </Link>
                </div>
              </article>
            ))
          ) : (
            <CrmEmptyState
              title="No contact requests found."
              body="Adjust the filters or wait for new website inquiries to arrive."
            />
          )}
        </div>
        <CrmPagination
          basePath="/crm/contact-requests"
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          searchParams={{
            q: filters.q,
            status: filters.status,
            priority: filters.priority,
            source: filters.source,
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

