import Link from "next/link";

type CrmPaginationProps = {
  basePath: string;
  currentPage: number;
  totalPages: number;
  searchParams?: Record<string, string | undefined>;
};

function buildHref(
  basePath: string,
  searchParams: Record<string, string | undefined>,
  page: number,
) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    if (!value || key === "page") {
      continue;
    }

    params.set(key, value);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

function getVisiblePages(currentPage: number, totalPages: number) {
  const pages = new Set<number>([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  return Array.from(pages).filter((page) => page >= 1 && page <= totalPages).sort((a, b) => a - b);
}

export function CrmPagination({
  basePath,
  currentPage,
  totalPages,
  searchParams = {},
}: CrmPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = getVisiblePages(currentPage, totalPages);

  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border border-[#d7ebe4] bg-[linear-gradient(180deg,#ffffff_0%,#f7fcfa_100%)] px-5 py-4 shadow-[0_16px_38px_rgba(12,50,41,0.06)]">
      <p className="text-sm text-slate-600">
        Page <span className="font-semibold text-ink">{currentPage}</span> of{" "}
        <span className="font-semibold text-ink">{totalPages}</span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={buildHref(basePath, searchParams, Math.max(1, currentPage - 1))}
          aria-disabled={currentPage === 1}
          className={`brand-button-secondary px-4 py-2 text-sm font-semibold ${
            currentPage === 1 ? "pointer-events-none opacity-45" : ""
          }`}
        >
          Previous
        </Link>
        {pages.map((page, index) => {
          const previousPage = pages[index - 1];
          const showGap = previousPage && page - previousPage > 1;

          return (
            <span key={page} className="flex items-center gap-2">
              {showGap ? <span className="px-1 text-slate-400">…</span> : null}
              <Link
                href={buildHref(basePath, searchParams, page)}
                className={
                  page === currentPage
                    ? "brand-button-primary px-4 py-2 text-sm font-semibold"
                    : "brand-button-secondary px-4 py-2 text-sm font-semibold"
                }
              >
                {page}
              </Link>
            </span>
          );
        })}
        <Link
          href={buildHref(basePath, searchParams, Math.min(totalPages, currentPage + 1))}
          aria-disabled={currentPage === totalPages}
          className={`brand-button-secondary px-4 py-2 text-sm font-semibold ${
            currentPage === totalPages ? "pointer-events-none opacity-45" : ""
          }`}
        >
          Next
        </Link>
      </div>
    </div>
  );
}
