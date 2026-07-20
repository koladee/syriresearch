import { NextResponse } from "next/server";
import {
  hasContactRequestErrors,
  type ContactRequestPayload,
  validateContactRequestPayload,
} from "@/lib/contact-requests";
import { addContactRequest } from "@/lib/crm-store";
import { sendContactRequestEmails } from "@/lib/email-workflows";

export async function POST(request: Request) {
  const payload = (await request.json()) as ContactRequestPayload;
  const errors = validateContactRequestPayload(payload);

  if (hasContactRequestErrors(errors)) {
    return NextResponse.json(
      {
        message: "Please correct the highlighted fields and try again.",
        errors,
      },
      { status: 400 },
    );
  }

  const record = await addContactRequest(payload);
  try {
    await sendContactRequestEmails(
      {
        id: Number(record.get("id")),
        recordId: String(record.get("recordId")),
      },
      payload,
    );
  } catch (error) {
    console.error("Contact request email workflow failed after record creation.", {
      recordId: String(record.get("recordId")),
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }

  return NextResponse.json({
    recordId: String(record.get("recordId")),
    crmStatus: String(record.get("crmStatus")),
    submittedAt: String(record.get("createdAt")),
    nextSteps: [
      "A member of the SYRI Research team can review your message.",
      "You may be contacted using your preferred follow-up method.",
      "Your inquiry is now ready for internal response handling.",
    ],
  });
}
