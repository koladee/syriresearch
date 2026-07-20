import { NextResponse } from "next/server";
import { getCrmSession } from "@/lib/auth";
import { canAccessIntakeCategory, getCrmAccessProfile, hasCrmFeature } from "@/lib/crm-access";
import {
  hasIntakeErrors,
  normalizeIntakePayload,
  type IntakePayload,
  validateIntakePayload,
} from "@/lib/intake";
import { addStaffIntakeSubmission, getPatientByIdForCrm } from "@/lib/crm-store";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getCrmSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }
  const accessProfile = await getCrmAccessProfile(session);

  if (!hasCrmFeature(accessProfile, "patients")) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 403 });
  }

  const { id } = await params;
  const patientId = Number(id);

  if (!Number.isFinite(patientId) || patientId < 1) {
    return NextResponse.json({ message: "Invalid patient record." }, { status: 400 });
  }

  const patient = await getPatientByIdForCrm(patientId);
  const payload = (await request.json()) as IntakePayload;
  const normalizedPayload = normalizeIntakePayload({
    ...payload,
    fullName: patient.fullName,
    email: patient.email,
  });

  if (!canAccessIntakeCategory(accessProfile, normalizedPayload.focusArea)) {
    return NextResponse.json({ message: "You do not have access to that intake category." }, { status: 403 });
  }

  const errors = validateIntakePayload(normalizedPayload);

  if (hasIntakeErrors(errors)) {
    return NextResponse.json(
      {
        message: "Please correct the highlighted fields and try again.",
        errors,
      },
      { status: 400 },
    );
  }

  const record = await addStaffIntakeSubmission(patientId, normalizedPayload, session.userId);

  return NextResponse.json({
    recordId: String(record.get("recordId")),
    crmStatus: String(record.get("crmStatus")),
    portalStatus: "Submitted",
    submittedAt: String(record.get("createdAt")),
    recordUrl: `/crm/intake-submissions/${Number(record.get("id"))}`,
    nextSteps: [
      "The intake is now stored in the CRM under the selected patient.",
      "Workflow ownership and next actions can now be assigned from the intake record.",
      "This patient can be reviewed from both the Patients section and Intake Queue.",
    ],
  });
}
