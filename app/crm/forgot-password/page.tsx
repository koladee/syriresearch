import { CrmForgotPasswordForm } from "@/components/crm-forgot-password-form";

export const dynamic = "force-dynamic";

export default function CrmForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-lg px-6 py-20 lg:px-10">
      <CrmForgotPasswordForm />
    </div>
  );
}
