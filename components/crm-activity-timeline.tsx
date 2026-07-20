import type { CrmActivityRecord } from "@/lib/crm-store";
import { CrmEmptyState } from "@/components/crm-empty-state";

export function CrmActivityTimeline({ activities }: { activities: CrmActivityRecord[] }) {
  return (
    <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-panel">
      <p className="text-sm uppercase tracking-[0.35em] text-accent">Activity</p>
      <div className="mt-6 grid gap-4">
        {activities.length ? (
          activities.map((activity) => (
            <article key={activity.id} className="rounded-[1.5rem] border border-slate-200 bg-shell p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold text-ink">{activity.body}</p>
                <p className="text-sm text-slate-500">
                  {new Date(activity.createdAt).toLocaleString()}
                </p>
              </div>
              <p className="mt-2 text-sm text-slate-500">
                {activity.actorName ? `By ${activity.actorName}` : "System"}
              </p>
            </article>
          ))
        ) : (
          <CrmEmptyState
            title="No activity yet."
            body="Workflow changes, notes, assignments, and responses will appear in this timeline."
          />
        )}
      </div>
    </section>
  );
}
