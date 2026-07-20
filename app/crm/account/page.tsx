import { AuthSwitchButton } from "@/components/auth-switch-button";
import { CrmChangePasswordForm } from "@/components/crm-change-password-form";
import { CrmLogoutButton } from "@/components/crm-logout-button";
import { CrmShell } from "@/components/crm-shell";
import { requireCrmSession } from "@/lib/auth";
import { getCrmAccessProfile, getCrmLandingRoute, hasCrmFeature } from "@/lib/crm-access";
import { hasPatientAccessByEmail } from "@/lib/crm-store";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CrmAccountPage() {
  const session = await requireCrmSession();
  const accessProfile = await getCrmAccessProfile(session);
  if (!hasCrmFeature(accessProfile, "account")) {
    redirect(getCrmLandingRoute(accessProfile));
  }
  const canSwitchToPatient = await hasPatientAccessByEmail(session.email);

  return (
    <CrmShell
      eyebrow="Account"
      title="Access and security"
      description="Manage your CRM credentials, linked portal access, and secure sign-out from one place."
      session={session}
      allowedFeatures={accessProfile.crmFeatures}
      canManageStaff={accessProfile.isAdmin}
      canSwitchToPatient={canSwitchToPatient}
    >
      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
          <p className="text-sm uppercase tracking-[0.35em] text-accent">Profile</p>
          <div className="mt-6 grid gap-4 text-sm text-slate-600">
            <p>
              <span className="font-semibold text-ink">Signed in as:</span> {session.fullName}
            </p>
            <p>
              <span className="font-semibold text-ink">Email:</span> {session.email}
            </p>
            <p>
              <span className="font-semibold text-ink">Role:</span> {session.role}
            </p>
            <p>
              <span className="font-semibold text-ink">Linked patient access:</span>{" "}
              {canSwitchToPatient ? "Available" : "Not linked yet"}
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {canSwitchToPatient ? (
              <AuthSwitchButton target="patient" label="Open Patient View" />
            ) : null}
            <CrmLogoutButton />
          </div>
        </section>

        <CrmChangePasswordForm />
      </div>
    </CrmShell>
  );
}
