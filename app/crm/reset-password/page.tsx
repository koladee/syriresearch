import { CrmResetPasswordForm } from "@/components/crm-reset-password-form";

export const dynamic = "force-dynamic";

export default function CrmResetPasswordPage() {
  return (
    <div className="mx-auto max-w-lg px-6 py-20 lg:px-10">
      <CrmResetPasswordForm />
    </div>
  );
}
