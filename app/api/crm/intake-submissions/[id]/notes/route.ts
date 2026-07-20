import { NextResponse } from "next/server";
import { getCrmSession } from "@/lib/auth";
import { canAccessIntakeCategory, getCrmAccessProfile, hasCrmFeature } from "@/lib/crm-access";
import { addSubmissionNote, getIntakeSubmissionById } from "@/lib/crm-store";

export async function POST(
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

  if (!["admin", "staff"].includes(accessProfile.role)) {
    return NextResponse.json({ message: "You do not have permission to add notes." }, { status: 403 });
  }

  const { id } = await params;
  const { record } = await getIntakeSubmissionById(Number(id));
  if (!canAccessIntakeCategory(accessProfile, record.focusArea)) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 403 });
  }
  const payload = (await request.json()) as { body?: string };
  const body = payload.body?.trim() || "";

  if (body.length < 3) {
    return NextResponse.json({ message: "Note is too short." }, { status: 400 });
  }

  const note = await addSubmissionNote("intake_submission", Number(id), session.userId, body);

  return NextResponse.json({
    id: Number(note.get("id")),
    body: String(note.get("body")),
    createdAt: String(note.get("createdAt")),
  });
}
