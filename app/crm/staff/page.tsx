import Link from "next/link";
import { redirect } from "next/navigation";
import { CrmStaffAccessForm } from "@/components/crm-staff-access-form";
import { CrmShell } from "@/components/crm-shell";
import { CrmPagination } from "@/components/crm-pagination";
import { CrmStaffForm } from "@/components/crm-staff-form";
import { requireCrmSession } from "@/lib/auth";
import {
  crmFeatureOptions,
  getCrmAccessProfile,
  getCrmLandingRoute,
  getIntakeCategoryOptions,
  hasCrmFeature,
} from "@/lib/crm-access";
import { getStaffDirectory, hasPatientAccessByEmail } from "@/lib/crm-store";
import { normalizePage, paginateItems } from "@/lib/pagination";

export const dynamic = "force-dynamic";
const pageSize = 10;

export default async function CrmStaffPage({
  searchParams,
}: {
  searchParams?: Promise<{
    q?: string;
    role?: string;
    page?: string;
  }>;
}) {
  const session = await requireCrmSession();
  const accessProfile = await getCrmAccessProfile(session);
  if (!hasCrmFeature(accessProfile, "staff")) {
    redirect(getCrmLandingRoute(accessProfile));
  }
  const filters = (await searchParams) || {};
  const staff = await getStaffDirectory();
  const canSwitchToPatient = await hasPatientAccessByEmail(session.email);
  const categoryOptions = getIntakeCategoryOptions();
  const search = filters.q?.trim().toLowerCase() || "";
  const roleFilter = filters.role || "all";
  const filtered = staff.filter((member) => {
    const matchesSearch =
      !search ||
      member.fullName.toLowerCase().includes(search) ||
      member.email.toLowerCase().includes(search);
    const matchesRole = roleFilter === "all" || member.role === roleFilter;
    return matchesSearch && matchesRole;
  });
  const pagination = paginateItems(filtered, normalizePage(filters.page), pageSize);

  return (
    <CrmShell
      eyebrow="Staff Access"
      title="CRM team directory"
      description="Review team coverage, assign module access, and control intake visibility from one organized staff workspace."
      session={session}
      allowedFeatures={accessProfile.crmFeatures}
      canManageStaff={accessProfile.isAdmin}
      canSwitchToPatient={canSwitchToPatient}
    >
      <div className="grid gap-8 xl:grid-cols-[0.92fr_1.08fr]">
        {accessProfile.isAdmin ? (
          <CrmStaffForm featureOptions={crmFeatureOptions} categoryOptions={categoryOptions} />
        ) : (
          <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
            <p className="text-sm uppercase tracking-[0.35em] text-accent">Staff Access</p>
            <h2 className="title-accent mt-3 font-display text-3xl">View-only directory</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Your account can review the staff directory, but only admin users can create accounts or change access permissions.
            </p>
          </section>
        )}
        <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-accent">Directory</p>
              <h2 className="title-accent mt-3 font-display text-3xl">CRM staff members</h2>
            </div>
            <p className="text-sm text-slate-500">{pagination.totalItems} records</p>
          </div>
          <form className="mt-5 grid gap-4 md:grid-cols-[1.2fr_0.8fr_auto]">
            <input
              type="text"
              name="q"
              defaultValue={filters.q || ""}
              placeholder="Search by staff name or email"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
            />
            <select
              name="role"
              defaultValue={roleFilter}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
            >
              <option value="all">All roles</option>
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
            </select>
            <div className="flex gap-3">
              <button type="submit" className="brand-button-primary px-5 py-3 text-sm font-semibold">
                Apply
              </button>
              <Link href="/crm/staff" className="brand-button-secondary px-5 py-3 text-sm font-semibold">
                Reset
              </Link>
            </div>
          </form>
          <div className="mt-5 grid gap-4">
            {pagination.items.length ? (
              pagination.items.map((member) => (
                accessProfile.isAdmin ? (
                  <CrmStaffAccessForm
                    key={member.id}
                    member={member}
                    featureOptions={crmFeatureOptions}
                    categoryOptions={categoryOptions}
                  />
                ) : (
                  <article key={member.id} className="rounded-[1.5rem] border border-slate-200 bg-shell p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-ink">{member.fullName}</p>
                        <p className="mt-1 text-sm text-slate-500">{member.email}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-accent">{member.role}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {member.lastLoginAt
                            ? `Last login ${new Date(member.lastLoginAt).toLocaleString()}`
                            : "No login yet"}
                        </p>
                      </div>
                    </div>
                  </article>
                )
              ))
            ) : (
              <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-shell px-5 py-6 text-sm text-slate-600">
                No staff records matched the current search or role filter.
              </div>
            )}
          </div>
          <CrmPagination
            basePath="/crm/staff"
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            searchParams={{
              q: filters.q,
              role: roleFilter !== "all" ? roleFilter : undefined,
            }}
          />
        </section>
      </div>
    </CrmShell>
  );
}
