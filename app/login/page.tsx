import { redirect } from "next/navigation";
import { CrmLoginForm } from "@/components/crm-login-form";
import { getCrmSession, getPatientSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const [crmSession, patientSession] = await Promise.all([getCrmSession(), getPatientSession()]);

  if (crmSession) {
    redirect("/crm");
  }

  if (patientSession) {
    redirect("/patient/dashboard");
  }

  return (
    <div className="mx-auto max-w-lg px-6 py-20 lg:px-10">
      <CrmLoginForm />
    </div>
  );
}
