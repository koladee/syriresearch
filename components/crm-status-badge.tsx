export function CrmStatusBadge({ status }: { status: string }) {
  const tone =
    status === "New"
      ? "border-teal-200 bg-teal-50 text-teal-800"
      : status === "In Review"
        ? "bg-amber-100 text-amber-800 border-amber-200"
        : status === "Active Follow-Up"
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : status === "Responded"
            ? "border-green-200 bg-green-50 text-green-800"
            : "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${tone}`}>
      {status}
    </span>
  );
}
