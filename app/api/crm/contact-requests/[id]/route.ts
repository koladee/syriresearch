import { NextResponse } from "next/server";
import { getCrmSession } from "@/lib/auth";
import { getCrmAccessProfile, hasCrmFeature } from "@/lib/crm-access";
import { contactRequestStatuses, crmPriorityLevels } from "@/lib/crm";
import { getContactRequestById, updateContactRequestRecord } from "@/lib/crm-store";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getCrmSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }
  const accessProfile = await getCrmAccessProfile(session);
  if (!hasCrmFeature(accessProfile, "contacts")) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 403 });
  }

  const { id } = await params;
  const payload = (await request.json()) as {
    crmStatus?: string;
    assignedStaffUserId?: number | null;
    ownerStaffUserId?: number | null;
    nextAction?: string | null;
    dueDate?: string | null;
    priorityLevel?: string;
    categoryTag?: string | null;
    closedReason?: string | null;
    responseSummary?: string | null;
  };
  const recordId = Number(id);
  const { record } = await getContactRequestById(recordId);

  const touchesWorkflow =
    payload.crmStatus !== undefined ||
    payload.assignedStaffUserId !== undefined ||
    payload.ownerStaffUserId !== undefined ||
    payload.nextAction !== undefined ||
    payload.dueDate !== undefined ||
    payload.priorityLevel !== undefined ||
    payload.categoryTag !== undefined ||
    payload.closedReason !== undefined;
  const touchesResponseDraft = payload.responseSummary !== undefined;

  if (touchesWorkflow && !accessProfile.isAdmin) {
    return NextResponse.json({ message: "Only admins can update workflow fields." }, { status: 403 });
  }

  if (touchesResponseDraft && !(accessProfile.isAdmin || record.assignedStaffUserId === session.userId)) {
    return NextResponse.json(
      { message: "Only the assigned staff member or an admin can save response drafts." },
      { status: 403 },
    );
  }

  if (
    payload.crmStatus !== undefined &&
    !contactRequestStatuses.includes(payload.crmStatus as (typeof contactRequestStatuses)[number])
  ) {
    return NextResponse.json({ message: "Invalid status." }, { status: 400 });
  }

  if (
    payload.priorityLevel !== undefined &&
    !crmPriorityLevels.includes(payload.priorityLevel as (typeof crmPriorityLevels)[number])
  ) {
    return NextResponse.json({ message: "Invalid priority." }, { status: 400 });
  }

  const updatedRecord = await updateContactRequestRecord(recordId, payload, session.userId);

  return NextResponse.json({
    id: Number(updatedRecord.get("id")),
    recordId: String(updatedRecord.get("recordId")),
    crmStatus: String(updatedRecord.get("crmStatus")),
  });
}
