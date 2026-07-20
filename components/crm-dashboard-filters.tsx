import Link from "next/link";
import { contactRequestStatuses, crmPriorityLevels, intakeSubmissionStatuses } from "@/lib/crm";

export function CrmDashboardFilters({
  current,
  sourceOptions,
  categoryOptions = [],
  subcategoryOptions = [],
  exportHref,
  basePath = "/crm",
  hideSubmissionType = false,
}: {
  current: {
    q: string;
    status: string;
    priority: string;
    source: string;
    category?: string;
    subcategory?: string;
    dateFrom: string;
    dateTo: string;
    submissionType: string;
    assigned: string;
    sort: string;
  };
  sourceOptions: string[];
  categoryOptions?: string[];
  subcategoryOptions?: string[];
  exportHref: string;
  basePath?: string;
  hideSubmissionType?: boolean;
}) {
  const statuses = Array.from(new Set([...contactRequestStatuses, ...intakeSubmissionStatuses]));

  return (
    <form className="mt-8 rounded-[1.75rem] border border-[#d7ebe4] bg-[linear-gradient(180deg,#ffffff_0%,#f7fcfa_100%)] p-6 shadow-[0_18px_40px_rgba(12,50,41,0.07)]">
      <div className="grid gap-5">
        <section className="rounded-[1.35rem] border border-[#deece7] bg-white/75 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-accent">Search & scope</p>
          <div className="mt-4 grid gap-4 lg:grid-cols-12">
            <label className="block lg:col-span-5">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Search</span>
              <input
                type="text"
                name="q"
                defaultValue={current.q}
                placeholder="Name, email, phone, topic"
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
              />
            </label>
            {!hideSubmissionType ? (
              <label className="block lg:col-span-3">
                <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Record Type</span>
                <select
                  name="submissionType"
                  defaultValue={current.submissionType}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
                >
                  <option value="all">All</option>
                  <option value="contact_request">Contact Requests</option>
                  <option value="intake_submission">Intake Submissions</option>
                </select>
              </label>
            ) : null}
            <label className="block lg:col-span-2">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Source</span>
              <select
                name="source"
                defaultValue={current.source}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
              >
                <option value="all">All</option>
                {sourceOptions.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            </label>
            <label className="block lg:col-span-2">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Sort</span>
              <select
                name="sort"
                defaultValue={current.sort}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
            </label>
          </div>
        </section>

        <section className="rounded-[1.35rem] border border-[#deece7] bg-white/75 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-accent">Workflow</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <label className="block">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Status</span>
              <select
                name="status"
                defaultValue={current.status}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
              >
                <option value="all">All</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Priority</span>
              <select
                name="priority"
                defaultValue={current.priority}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
              >
                <option value="all">All</option>
                {crmPriorityLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Assignment</span>
              <select
                name="assigned"
                defaultValue={current.assigned}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
              >
                <option value="all">All</option>
                <option value="assigned">Assigned</option>
                <option value="unassigned">Unassigned</option>
              </select>
            </label>
            {categoryOptions.length ? (
              <label className="block">
                <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Category</span>
                <select
                  name="category"
                  defaultValue={current.category || "all"}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
                >
                  <option value="all">All</option>
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {subcategoryOptions.length ? (
              <label className="block">
                <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Sub Category</span>
                <select
                  name="subcategory"
                  defaultValue={current.subcategory || "all"}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
                >
                  <option value="all">All</option>
                  {subcategoryOptions.map((subcategory) => (
                    <option key={subcategory} value={subcategory}>
                      {subcategory}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
        </section>

        <section className="rounded-[1.35rem] border border-[#deece7] bg-white/75 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-accent">Date range</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <label className="block">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Date From</span>
              <input
                type="date"
                name="dateFrom"
                defaultValue={current.dateFrom}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
              />
            </label>
            <label className="block">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-500">Date To</span>
              <input
                type="date"
                name="dateTo"
                defaultValue={current.dateTo}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-accent focus:bg-[#fcfffe]"
              />
            </label>
          </div>
        </section>
      </div>

      <div className="mt-5 flex flex-wrap gap-3 border-t border-[#deece7] pt-5">
        <button
          type="submit"
          className="brand-button-primary px-5 py-3 text-sm font-semibold"
        >
          Apply Filters
        </button>
        <Link
          href={exportHref}
          className="brand-button-secondary border-[#cfe6df] bg-[#f5fbf8] px-5 py-3 text-sm font-semibold text-[#0f5f55] hover:bg-[#ecf8f3] hover:text-[#0b5249]"
        >
          Export CSV
        </Link>
        <Link
          href={basePath}
          className="brand-button-secondary px-5 py-3 text-sm font-semibold"
        >
          Reset
        </Link>
      </div>
    </form>
  );
}
