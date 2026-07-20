import { NextResponse } from "next/server";
import {
  hasIntakeErrors,
  normalizeIntakePayload,
  type IntakePayload,
  validateIntakePayload,
} from "@/lib/intake";
import { addIntakeSubmission, preparePatientPortalAccess } from "@/lib/crm-store";
import { sendIntakeSubmissionEmails } from "@/lib/email-workflows";
import { isMailgunConfigured } from "@/lib/mailgun";

export async function POST(request: Request) {
  const payload = (await request.json()) as IntakePayload;
  const errors = validateIntakePayload(payload);

  if (hasIntakeErrors(errors)) {
    return NextResponse.json(
      {
        message: "Please correct the highlighted fields and try again.",
        errors,
      },
      { status: 400 },
    );
  }

  const normalizedPayload = normalizeIntakePayload(payload);
  const record = await addIntakeSubmission(normalizedPayload);
  const portalAccess = await preparePatientPortalAccess(normalizedPayload.email);
  try {
    await sendIntakeSubmissionEmails(
      {
        id: Number(record.get("id")),
        recordId: String(record.get("recordId")),
      },
      normalizedPayload,
      portalAccess,
    );
  } catch (error) {
    console.error("Intake submission email workflow failed after record creation.", {
      recordId: String(record.get("recordId")),
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }

  return NextResponse.json({
    recordId: String(record.get("recordId")),
    crmStatus: String(record.get("crmStatus")),
    portalStatus: "Submitted",
    submittedAt: String(record.get("createdAt")),
    nextSteps: [
      "A member of the SYRI Research team can now review your submission.",
      "You may be contacted using your selected follow-up method.",
      "Your information is now ready for internal intake review.",
    ],
    portalAccess: portalAccess
      ? {
          ...portalAccess,
          setupUrl:
            portalAccess.requiresPasswordSetup &&
            (!isMailgunConfigured() || process.env.NODE_ENV !== "production")
              ? portalAccess.setupUrl
              : null,
        }
      : null,
  });
}
