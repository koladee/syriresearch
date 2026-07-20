export function CrmEmptyState({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-shell px-5 py-6 text-sm text-slate-600">
      <p className="font-semibold text-ink">{title}</p>
      <p className="mt-2 leading-7">{body}</p>
    </div>
  );
}
