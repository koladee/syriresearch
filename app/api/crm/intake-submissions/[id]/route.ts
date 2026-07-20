import { NextResponse } from "next/server";
import { getCrmSession } from "@/lib/auth";
import { canAccessIntakeCategory, getCrmAccessProfile, hasCrmFeature } from "@/lib/crm-access";
import { crmPriorityLevels, intakeSubmissionStatuses } from "@/lib/crm";
import { getIntakeSubmissionById, updateIntakeSubmissionRecord } from "@/lib/crm-store";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getCrmSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }
  const accessProfile = await getCrmAccessProfile(session);
  if (!hasCrmFeature(accessProfile, "intakes")) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 403 });
  }

  if (!accessProfile.isAdmin) {
    return NextResponse.json({ message: "Only admins can update intake workflow." }, { status: 403 });
  }

  const { id } = await params;
  const { record } = await getIntakeSubmissionById(Number(id));
  if (!canAccessIntakeCategory(accessProfile, record.focusArea)) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 403 });
  }
  const payload = (await request.json()) as {
    crmStatus?: string;
    assignedStaffUserId?: number | null;
    ownerStaffUserId?: number | null;
    nextAction?: string | null;
    dueDate?: string | null;
    priorityLevel?: string;
    categoryTag?: string | null;
    closedReason?: string | null;
  };

  if (
    payload.crmStatus !== undefined &&
    !intakeSubmissionStatuses.includes(payload.crmStatus as (typeof intakeSubmissionStatuses)[number])
  ) {
    return NextResponse.json({ message: "Invalid status." }, { status: 400 });
  }

  if (
    payload.priorityLevel !== undefined &&
    !crmPriorityLevels.includes(payload.priorityLevel as (typeof crmPriorityLevels)[number])
  ) {
    return NextResponse.json({ message: "Invalid priority." }, { status: 400 });
  }

  const updatedRecord = await updateIntakeSubmissionRecord(Number(id), payload, session.userId);

  return NextResponse.json({
    id: Number(updatedRecord.get("id")),
    recordId: String(updatedRecord.get("recordId")),
    crmStatus: String(updatedRecord.get("crmStatus")),
  });
}
