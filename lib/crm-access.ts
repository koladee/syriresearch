import type { SessionPayload } from "@/lib/session-token";
import { StaffUser, syncDatabase } from "@/lib/db";
import { createCrmAccessProfile } from "@/lib/crm-access-config";

export * from "@/lib/crm-access-config";

export async function getCrmAccessProfile(session: SessionPayload) {
  await syncDatabase();
  const staffUser = await StaffUser.findByPk(session.userId);

  if (!staffUser) {
    return createCrmAccessProfile({
      userId: session.userId,
      role: session.role,
      crmFeatures: undefined,
      intakeCategoryAccess: undefined,
    });
  }

  return createCrmAccessProfile({
    userId: Number(staffUser.get("id")),
    role: String(staffUser.get("role")),
    crmFeatures: staffUser.get("crmFeatures"),
    intakeCategoryAccess: staffUser.get("intakeCategoryAccess"),
  });
}
