import Link from "next/link";
import { IntakeForm } from "@/components/intake-form";
import { CrmShell } from "@/components/crm-shell";
import { requireCrmSession } from "@/lib/auth";
import {
  canAccessIntakeCategory,
  getCrmAccessProfile,
  getCrmLandingRoute,
  hasCrmFeature,
} from "@/lib/crm-access";
import { getPatientByIdForCrm, hasPatientAccessByEmail } from "@/lib/crm-store";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CrmPatientIntakePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireCrmSession();
  const accessProfile = await getCrmAccessProfile(session);
  if (!hasCrmFeature(accessProfile, "patients")) {
    redirect(getCrmLandingRoute(accessProfile));
  }
  const { id } = await params;
  const patient = await getPatientByIdForCrm(Number(id));
  const canSwitchToPatient = await hasPatientAccessByEmail(session.email);

  return (
    <CrmShell
      eyebrow="Patient Intake"
      title={`Create intake for ${patient.fullName}`}
      description="Capture a structured intake directly from the CRM while keeping the selected patient identity locked to the enrolled record."
      session={session}
      allowedFeatures={accessProfile.crmFeatures}
      canManageStaff={accessProfile.isAdmin}
      canSwitchToPatient={canSwitchToPatient}
      headerActions={
        <Link
          href="/crm/patients"
          className="brand-button-secondary px-5 py-3 text-sm font-semibold"
        >
          Back to Patients
        </Link>
      }
    >
      <div className="grid gap-8 xl:grid-cols-[0.42fr_0.58fr]">
        <div className="grid gap-6">
          <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
            <p className="text-sm uppercase tracking-[0.35em] text-accent">Selected Patient</p>
            <div className="mt-5 grid gap-4 text-sm text-slate-600">
              <p>
                <span className="font-semibold text-ink">Name:</span> {patient.fullName}
              </p>
              <p>
                <span className="font-semibold text-ink">Email:</span> {patient.email}
              </p>
              <p>
                <span className="font-semibold text-ink">Portal:</span>{" "}
                {patient.portalStatus === "ready" ? "Ready" : "Setup pending"}
              </p>
              <p>
                <span className="font-semibold text-ink">Contact Requests:</span> {patient.contactRequestCount}
              </p>
              <p>
                <span className="font-semibold text-ink">Existing Intakes:</span> {patient.intakeSubmissionCount}
              </p>
              <p>
                <span className="font-semibold text-ink">Last Login:</span>{" "}
                {patient.lastLoginAt ? new Date(patient.lastLoginAt).toLocaleString() : "No login yet"}
              </p>
            </div>
          </section>

          {patient.latestIntake ? (
            <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-accent">Latest Intake</p>
                  <h2 className="title-accent mt-3 font-display text-2xl">{patient.latestIntake.focusArea}</h2>
                </div>
                {hasCrmFeature(accessProfile, "intakes") &&
                canAccessIntakeCategory(accessProfile, patient.latestIntake.focusArea) ? (
                  <Link
                    href={`/crm/intake-submissions/${patient.latestIntake.id}`}
                    className="brand-button-secondary px-4 py-2 text-sm font-semibold"
                  >
                    Open Record
                  </Link>
                ) : null}
              </div>
              <div className="mt-5 grid gap-3 text-sm text-slate-600">
                <p>
                  <span className="font-semibold text-ink">Complaint:</span> {patient.latestIntake.complaintCategory}
                </p>
                <p>
                  <span className="font-semibold text-ink">Service Line:</span> {patient.latestIntake.serviceLine}
                </p>
                <p>
                  <span className="font-semibold text-ink">Status:</span> {patient.latestIntake.crmStatus}
                </p>
                <p>
                  <span className="font-semibold text-ink">Submitted:</span>{" "}
                  {new Date(patient.latestIntake.submittedAt).toLocaleString()}
                </p>
              </div>
            </section>
          ) : null}

          <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
            <p className="text-sm uppercase tracking-[0.35em] text-accent">Recent Activity</p>
            <div className="mt-5 grid gap-5">
              {patient.recentIntakes.length ? (
                <div className="grid gap-4">
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Recent Intakes</p>
                  {patient.recentIntakes.map((record) => (
                    <div key={`intake-${record.id}`} className="rounded-2xl border border-[#dbece6] bg-shell px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Intake</p>
                      <p className="mt-2 font-semibold text-ink">{record.focusArea}</p>
                      <p className="mt-1 text-sm text-slate-600">{record.complaintCategory}</p>
                      <p className="mt-1 text-xs text-slate-500">{new Date(record.submittedAt).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              {patient.recentContacts.length ? (
                <div className="grid gap-4">
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Recent Contacts</p>
                  {patient.recentContacts.map((record) => (
                    <div key={`contact-${record.id}`} className="rounded-2xl border border-[#dbece6] bg-shell px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Contact Request</p>
                      <p className="mt-2 font-semibold text-ink">{record.topic}</p>
                      <p className="mt-1 text-sm text-slate-600">{record.crmStatus}</p>
                      <p className="mt-1 text-xs text-slate-500">{new Date(record.submittedAt).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              {!patient.recentIntakes.length && !patient.recentContacts.length ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-shell px-4 py-4 text-sm text-slate-600">
                  No prior CRM activity is on record for this patient yet.
                </div>
              ) : null}
            </div>
          </section>
        </div>

        <IntakeForm
          endpoint={`/api/crm/patients/${patient.id}/intake`}
          initialPayload={{
            fullName: patient.fullName,
            email: patient.email,
            phone: patient.latestIntake?.phone || "",
            city: patient.latestIntake?.city || "",
            state: patient.latestIntake?.state || "",
            dateOfBirth: patient.latestIntake?.dateOfBirth || "",
            diagnosisDate: patient.latestIntake?.diagnosisDate || "",
            serviceLine: patient.latestIntake?.serviceLine || "",
            focusArea: patient.latestIntake?.focusArea || "",
            complaintCategory: patient.latestIntake?.complaintCategory || "",
            preferredContactMethod: patient.latestIntake?.preferredContactMethod || "",
            marketingSource: patient.latestIntake?.marketingSource || "Direct Website Visit",
          }}
          lockedFields={["fullName", "email"]}
          eyebrow="CRM Intake"
          title="Submit intake for this patient."
          submitLabel="Create Intake Record"
          successTitle="The CRM intake record has been created."
          showPortalAccess={false}
        />
      </div>
    </CrmShell>
  );
}
