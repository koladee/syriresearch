import { NextResponse } from "next/server";
import { getCrmSession } from "@/lib/auth";
import { getCrmAccessProfile, hasCrmFeature } from "@/lib/crm-access";
import { sendContactResponseEmail } from "@/lib/email-workflows";
import { getContactRequestById, updateContactRequestRecord } from "@/lib/crm-store";

export async function POST(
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
  const payload = (await request.json()) as { subject?: string; body?: string };
  const subject = payload.subject?.trim() || "";
  const body = payload.body?.trim() || "";

  if (!subject || body.length < 10) {
    return NextResponse.json(
      { message: "Enter an email subject and a response message." },
      { status: 400 },
    );
  }

  const { record } = await getContactRequestById(Number(id));

  if (!(accessProfile.isAdmin || record.assignedStaffUserId === session.userId)) {
    return NextResponse.json(
      { message: "Only the assigned staff member or an admin can send responses." },
      { status: 403 },
    );
  }

  const result = await sendContactResponseEmail({
    submissionId: record.id,
    recordId: record.recordId,
    recipientEmail: record.email,
    recipientName: record.fullName,
    actorStaffUserId: session.userId,
    subject,
    body,
  });

  if (result.status !== "sent") {
    return NextResponse.json(
      { message: result.errorMessage || "Unable to send email response." },
      { status: 500 },
    );
  }

  await updateContactRequestRecord(
    record.id,
    {
      responseSummary: body,
      crmStatus: "Responded",
    },
    session.userId,
  );

  return NextResponse.json({ ok: true });
}
