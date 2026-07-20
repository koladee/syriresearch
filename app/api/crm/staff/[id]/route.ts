import { NextResponse } from "next/server";
import { getCrmSession } from "@/lib/auth";
import { type EditableCrmFeature, getCrmAccessProfile } from "@/lib/crm-access";
import { updateStaffUserAccess } from "@/lib/crm-store";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getCrmSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const accessProfile = await getCrmAccessProfile(session);
  if (!accessProfile.isAdmin) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 403 });
  }

  const { id } = await params;
  const staffUserId = Number(id);

  if (!Number.isFinite(staffUserId) || staffUserId < 1) {
    return NextResponse.json({ message: "Invalid staff record." }, { status: 400 });
  }

  const payload = (await request.json()) as {
    role?: string;
    crmFeatures?: EditableCrmFeature[];
    intakeCategoryAccess?: string[];
  };

  const role = payload.role?.trim() || "staff";
  if (!["admin", "staff"].includes(role)) {
    return NextResponse.json({ message: "Invalid staff role." }, { status: 400 });
  }

  const updatedUser = await updateStaffUserAccess(staffUserId, {
    role,
    crmFeatures: payload.crmFeatures,
    intakeCategoryAccess: payload.intakeCategoryAccess,
  });

  return NextResponse.json({
    id: Number(updatedUser.get("id")),
    fullName: String(updatedUser.get("fullName")),
    email: String(updatedUser.get("email")),
    role: String(updatedUser.get("role")),
  });
}
