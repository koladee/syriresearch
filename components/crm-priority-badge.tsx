export function CrmPriorityBadge({ priority }: { priority: string }) {
  const tone =
    priority === "Urgent"
      ? "border-rose-200 bg-rose-100 text-rose-800"
      : priority === "High"
        ? "border-orange-200 bg-orange-100 text-orange-800"
        : priority === "Low"
          ? "border-slate-200 bg-slate-100 text-slate-700"
          : "border-teal-200 bg-teal-50 text-teal-800";

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${tone}`}>
      {priority}
    </span>
  );
}
