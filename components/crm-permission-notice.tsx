export function CrmPermissionNotice({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
      <p className="text-sm uppercase tracking-[0.35em] text-accent">{title}</p>
      <p className="mt-4 text-sm leading-7 text-slate-600">{body}</p>
    </section>
  );
}
