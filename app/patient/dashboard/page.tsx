import { AuthSwitchButton } from "@/components/auth-switch-button";
import { CrmLogoutButton } from "@/components/crm-logout-button";
import { requirePatientSession } from "@/lib/auth";
import { getPatientDashboardData } from "@/lib/crm-store";

export const dynamic = "force-dynamic";

export default async function PatientDashboardPage() {
  const session = await requirePatientSession();
  const { patient, contactRequests, intakeSubmissions } = await getPatientDashboardData(
    session.patientUserId,
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow-accent text-sm uppercase tracking-[0.35em]">Patient Dashboard</p>
          <h1 className="title-accent mt-4 font-display text-5xl">{patient.fullName}</h1>
          <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
            Review your submitted inquiries, intake records, and current follow-up status.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {patient.canSwitchToCrm ? (
            <AuthSwitchButton target="crm" label="Switch to CRM" />
          ) : null}
          <CrmLogoutButton />
        </div>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Patient Email</p>
          <p className="mt-4 text-lg font-semibold text-ink">{patient.email}</p>
        </section>
        <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Contact Requests</p>
          <p className="title-accent mt-4 font-display text-4xl">{contactRequests.length}</p>
        </section>
        <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Intake Records</p>
          <p className="title-accent mt-4 font-display text-4xl">{intakeSubmissions.length}</p>
        </section>
      </div>

      <section className="mt-10 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-panel">
        <p className="text-sm uppercase tracking-[0.35em] text-accent">Contact Requests</p>
        <div className="mt-6 grid gap-4">
          {contactRequests.length ? (
            contactRequests.map((record) => (
              <article key={record.id} className="rounded-[1.5rem] border border-slate-200 bg-shell p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{record.topic}</p>
                    <p className="mt-1 text-sm text-slate-500">Record ID: {record.recordId}</p>
                  </div>
                  <div className="text-right text-sm text-slate-500">
                    <p className="font-semibold text-accent">{record.crmStatus}</p>
                    <p>{new Date(record.submittedAt).toLocaleString()}</p>
                  </div>
                </div>
                {record.responseSummary ? (
                  <p className="mt-4 text-sm leading-7 text-slate-700">{record.responseSummary}</p>
                ) : null}
              </article>
            ))
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-shell px-5 py-6 text-sm text-slate-600">
              No contact requests available yet.
            </div>
          )}
        </div>
      </section>

      <section className="mt-10 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-panel">
        <p className="text-sm uppercase tracking-[0.35em] text-accent">Intake Records</p>
        <div className="mt-6 grid gap-4">
          {intakeSubmissions.length ? (
            intakeSubmissions.map((record) => (
              <article key={record.id} className="rounded-[1.5rem] border border-slate-200 bg-shell p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{record.serviceLine}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {record.focusArea} | {record.complaintCategory}
                    </p>
                  </div>
                  <div className="text-right text-sm text-slate-500">
                    <p className="font-semibold text-accent">{record.crmStatus}</p>
                    <p>{new Date(record.submittedAt).toLocaleString()}</p>
                  </div>
                </div>
                <div className="mt-4 grid gap-2 text-sm text-slate-600 md:grid-cols-2">
                  <p>Record ID: {record.recordId}</p>
                  <p>Diagnosis Date: {record.diagnosisDate || "Not provided"}</p>
                  <p>
                    Due: {record.dueDate ? new Date(record.dueDate).toLocaleDateString() : "Not set"}
                  </p>
                </div>
                {record.nextAction ? (
                  <p className="mt-4 text-sm leading-7 text-slate-700">Next action: {record.nextAction}</p>
                ) : null}
              </article>
            ))
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-shell px-5 py-6 text-sm text-slate-600">
              No intake records available yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
