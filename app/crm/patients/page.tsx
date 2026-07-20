import Link from "next/link";
import { CrmPagination } from "@/components/crm-pagination";
import { CrmPatientForm } from "@/components/crm-patient-form";
import { CrmShell } from "@/components/crm-shell";
import { requireCrmSession } from "@/lib/auth";
import {
  canAccessIntakeCategory,
  getCrmAccessProfile,
  getCrmLandingRoute,
  hasCrmFeature,
} from "@/lib/crm-access";
import { getPatientDirectory, hasPatientAccessByEmail } from "@/lib/crm-store";
import { normalizePage, paginateItems } from "@/lib/pagination";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const pageSize = 10;

export default async function CrmPatientsPage({
  searchParams,
}: {
  searchParams?: Promise<{
    q?: string;
    portal?: string;
    page?: string;
  }>;
}) {
  const session = await requireCrmSession();
  const accessProfile = await getCrmAccessProfile(session);
  if (!hasCrmFeature(accessProfile, "patients")) {
    redirect(getCrmLandingRoute(accessProfile));
  }
  const filters = (await searchParams) || {};
  const canSwitchToPatient = await hasPatientAccessByEmail(session.email);
  const directory = await getPatientDirectory();
  const search = filters.q?.trim().toLowerCase() || "";
  const portalFilter = filters.portal || "all";
  const readyPortalPatients = directory.filter((patient) => patient.portalStatus === "ready").length;
  const activePatients = directory.filter((patient) => patient.lastActivityAt).length;
  const totalIntakes = directory.reduce((sum, patient) => sum + patient.intakeSubmissionCount, 0);

  const filtered = directory.filter((patient) => {
    const matchesSearch =
      !search ||
      patient.fullName.toLowerCase().includes(search) ||
      patient.email.toLowerCase().includes(search);
    const matchesPortal = portalFilter === "all" || patient.portalStatus === portalFilter;
    return matchesSearch && matchesPortal;
  });

  const pagination = paginateItems(filtered, normalizePage(filters.page), pageSize);

  return (
    <CrmShell
      eyebrow="Patients"
      title="Patient enrollment and access"
      description="Enroll patients, review portal readiness, and create CRM-side intake records from one organized workspace."
      session={session}
      allowedFeatures={accessProfile.crmFeatures}
      canManageStaff={accessProfile.isAdmin}
      canSwitchToPatient={canSwitchToPatient}
    >
      <div className="grid gap-8 xl:grid-cols-[0.92fr_1.08fr]">
        <CrmPatientForm />

        <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.35rem] border border-[#dbece6] bg-shell px-5 py-4">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Patients</p>
              <p className="title-accent mt-3 font-display text-3xl">{directory.length}</p>
            </div>
            <div className="rounded-[1.35rem] border border-[#dbece6] bg-shell px-5 py-4">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Portal Ready</p>
              <p className="title-accent mt-3 font-display text-3xl">{readyPortalPatients}</p>
            </div>
            <div className="rounded-[1.35rem] border border-[#dbece6] bg-shell px-5 py-4">
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Active Records</p>
              <p className="title-accent mt-3 font-display text-3xl">{activePatients}</p>
              <p className="mt-2 text-xs text-slate-500">{totalIntakes} intake records in queue</p>
            </div>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-accent">Patient Directory</p>
              <h2 className="title-accent mt-3 font-display text-3xl">Enrolled patients</h2>
            </div>
            <p className="text-sm text-slate-500">{filtered.length} records</p>
          </div>

          <form className="mt-6 rounded-[1.35rem] border border-[#dbece6] bg-shell p-4">
            <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
              <label className="block">
                <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Search</span>
                <input
                  type="text"
                  name="q"
                  defaultValue={filters.q || ""}
                  placeholder="Search by patient name or email"
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
                />
              </label>
              <label className="block">
                <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Portal State</span>
                <select
                  name="portal"
                  defaultValue={portalFilter}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
                >
                  <option value="all">All portal states</option>
                  <option value="ready">Portal ready</option>
                  <option value="setup_pending">Setup pending</option>
                </select>
              </label>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="submit" className="brand-button-primary px-5 py-3 text-sm font-semibold">
                Apply Filters
              </button>
              <Link href="/crm/patients" className="brand-button-secondary px-5 py-3 text-sm font-semibold">
                Reset
              </Link>
            </div>
          </form>

          <div className="mt-6 grid gap-4">
            {pagination.items.length ? (
              pagination.items.map((patient) => (
                <article key={patient.id} className="rounded-[1.5rem] border border-slate-200 bg-shell p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-ink">{patient.fullName}</p>
                      <p className="mt-1 text-sm text-slate-500">{patient.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-accent">
                        {patient.portalStatus === "ready" ? "Portal Ready" : "Setup Pending"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {patient.lastLoginAt
                          ? `Last login ${new Date(patient.lastLoginAt).toLocaleString()}`
                          : "No portal login yet"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-2 text-sm text-slate-600 md:grid-cols-3">
                    <p>Contact Requests: {patient.contactRequestCount}</p>
                    <p>Intake Records: {patient.intakeSubmissionCount}</p>
                    <p>
                      Last Activity:{" "}
                      {patient.lastActivityAt
                        ? new Date(patient.lastActivityAt).toLocaleString()
                        : "No activity yet"}
                    </p>
                  </div>

                  {patient.latestFocusArea || patient.latestContactTopic ? (
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      {patient.latestFocusArea ? (
                        <div className="rounded-2xl border border-[#dbece6] bg-white px-4 py-3 text-sm text-slate-600">
                          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Latest Intake</p>
                          <p className="mt-2 font-semibold text-ink">{patient.latestFocusArea}</p>
                          <p className="mt-1">{patient.latestComplaintCategory || "Category not tagged yet"}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {patient.latestIntakeSubmittedAt
                              ? new Date(patient.latestIntakeSubmittedAt).toLocaleString()
                              : "No intake date"}
                          </p>
                        </div>
                      ) : null}
                      {patient.latestContactTopic ? (
                        <div className="rounded-2xl border border-[#dbece6] bg-white px-4 py-3 text-sm text-slate-600">
                          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Latest Contact Topic</p>
                          <p className="mt-2 font-semibold text-ink">{patient.latestContactTopic}</p>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href={`/crm/patients/${patient.id}/intake`}
                      className="brand-button-primary px-4 py-2 text-sm font-semibold"
                    >
                      Create Intake
                    </Link>
                    {patient.latestIntakeId &&
                    patient.latestFocusArea &&
                    hasCrmFeature(accessProfile, "intakes") &&
                    canAccessIntakeCategory(accessProfile, patient.latestFocusArea) ? (
                      <Link
                        href={`/crm/intake-submissions/${patient.latestIntakeId}`}
                        className="brand-button-secondary px-4 py-2 text-sm font-semibold"
                      >
                        Open Latest Intake
                      </Link>
                    ) : null}
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-shell px-5 py-6 text-sm text-slate-600">
                No patients matched the current search or portal filter.
              </div>
            )}
          </div>

          <CrmPagination
            basePath="/crm/patients"
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            searchParams={{
              q: filters.q,
              portal: portalFilter !== "all" ? portalFilter : undefined,
            }}
          />
        </section>
      </div>
    </CrmShell>
  );
}
