import { redirect } from "next/navigation";
import { CrmSetupForm } from "@/components/crm-setup-form";
import { getCrmSession } from "@/lib/auth";
import { getCrmAuthState } from "@/lib/crm-store";

export const dynamic = "force-dynamic";

export default async function CrmSetupPage() {
  const session = await getCrmSession();
  const { hasUsers } = await getCrmAuthState();

  if (session) {
    redirect("/crm");
  }

  if (hasUsers) {
    redirect("/crm/login");
  }

  return (
    <div className="mx-auto max-w-lg px-6 py-20 lg:px-10">
      <CrmSetupForm />
    </div>
  );
}
