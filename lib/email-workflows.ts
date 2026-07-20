import type { ContactRequestPayload } from "@/lib/contact-requests";
import type { IntakePayload } from "@/lib/intake";
import type { PatientPortalAccess } from "@/lib/crm-store";
import { createEmailDispatch, createSubmissionActivity } from "@/lib/crm-store";
import {
  renderEmailParagraphs,
  renderEmailTemplate,
  renderMultilineHtmlBlock,
} from "@/lib/email-template";
import { getInternalNotificationRecipients, sendMailgunEmail } from "@/lib/mailgun";

async function logEmailResult(payload: {
  submissionType: "contact_request" | "intake_submission";
  submissionId: number;
  mailType: string;
  direction: "inbound-notification" | "outbound";
  recipient: string;
  subject: string;
  body?: string;
  actorStaffUserId?: number | null;
  result: Awaited<ReturnType<typeof sendMailgunEmail>>;
}) {
  await createEmailDispatch({
    submissionType: payload.submissionType,
    submissionId: payload.submissionId,
    mailType: payload.mailType,
    direction: payload.direction,
    recipient: payload.recipient,
    subject: payload.subject,
    body: payload.body,
    actorStaffUserId: payload.actorStaffUserId || null,
    status: payload.result.status,
    providerMessageId: payload.result.providerMessageId || null,
    errorMessage: payload.result.errorMessage || null,
  });

  await createSubmissionActivity(
    payload.submissionType,
    payload.submissionId,
    "email_dispatch",
    null,
    payload.result.status === "sent"
      ? `Email sent: ${payload.subject}`
      : payload.result.status === "skipped"
        ? `Email skipped: ${payload.subject}`
        : `Email failed: ${payload.subject}`,
  );
}

export async function sendContactRequestEmails(record: {
  id: number;
  recordId: string;
}, payload: ContactRequestPayload) {
  const internalRecipients = getInternalNotificationRecipients();
  const internalSubject = `New contact request: ${payload.fullName}`;
  const acknowledgementSubject = "SYRI Research received your inquiry";

  for (const recipient of internalRecipients) {
    const result = await sendMailgunEmail({
      to: recipient,
      subject: internalSubject,
      text:
        `A new contact request has been submitted.\n\n` +
        `Record ID: ${record.recordId}\n` +
        `Name: ${payload.fullName}\n` +
        `Email: ${payload.email}\n` +
        `Phone: ${payload.phone}\n` +
        `Topic: ${payload.topic}\n` +
        `Preferred Contact Method: ${payload.preferredContactMethod}\n\n` +
        `Message:\n${payload.message}`,
      html: renderEmailTemplate({
        eyebrow: "Internal Notification",
        title: "New contact request received",
        intro: [
          "A new website contact request has been submitted and is ready for team review.",
        ],
        detailRows: [
          { label: "Record ID", value: record.recordId },
          { label: "Name", value: payload.fullName },
          { label: "Email", value: payload.email },
          { label: "Phone", value: payload.phone },
          { label: "Topic", value: payload.topic },
          { label: "Contact Method", value: payload.preferredContactMethod },
        ],
        bodyHtml:
          `<p style="margin:0 0 12px;color:#1b7b6d;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;font-weight:700;">Message</p>` +
          renderMultilineHtmlBlock(payload.message),
      }),
    });

    await logEmailResult({
      submissionType: "contact_request",
      submissionId: record.id,
      mailType: "internal_notification",
      direction: "inbound-notification",
      recipient,
      subject: internalSubject,
      result,
    });
  }

  const acknowledgementResult = await sendMailgunEmail({
    to: payload.email,
    subject: acknowledgementSubject,
    text:
      `Hello ${payload.fullName},\n\n` +
      `Thank you for contacting SYRI Research. We have received your inquiry and a member of our team will follow up with you.\n\n` +
      `Record ID: ${record.recordId}\n` +
      `Topic: ${payload.topic}\n\n` +
      `SYRI Research`,
    html: renderEmailTemplate({
      eyebrow: "Contact Request",
      title: "We received your inquiry",
      intro: [
        `Hello ${payload.fullName},`,
        "Thank you for contacting SYRI Research. A member of our team will review your message and follow up with you.",
      ],
      detailRows: [
        { label: "Record ID", value: record.recordId },
        { label: "Topic", value: payload.topic },
        { label: "Preferred Contact", value: payload.preferredContactMethod },
      ],
      closing: ["SYRI Research Center"],
    }),
  });

  await logEmailResult({
    submissionType: "contact_request",
    submissionId: record.id,
    mailType: "acknowledgement",
    direction: "outbound",
    recipient: payload.email,
    subject: acknowledgementSubject,
    result: acknowledgementResult,
  });
}

export async function sendIntakeSubmissionEmails(record: {
  id: number;
  recordId: string;
}, payload: IntakePayload, portalAccess: PatientPortalAccess | null) {
  const internalRecipients = getInternalNotificationRecipients();
  const internalSubject = `New intake submission: ${payload.fullName}`;
  const acknowledgementSubject = "SYRI Research received your submission";
  const portalAccessBlock = portalAccess
    ? portalAccess.requiresPasswordSetup && portalAccess.setupUrl
      ? `\n\nPatient Portal Access:\nUse the secure link below to set your password and access your dashboard:\n${portalAccess.setupUrl}\n\nThis setup link expires in 30 minutes.`
      : `\n\nPatient Portal Access:\nYou can sign in to your dashboard here:\n${portalAccess.loginUrl}`
    : "";

  for (const recipient of internalRecipients) {
    const result = await sendMailgunEmail({
      to: recipient,
      subject: internalSubject,
      text:
        `A new intake submission has been received.\n\n` +
        `Record ID: ${record.recordId}\n` +
        `Name: ${payload.fullName}\n` +
        `Email: ${payload.email}\n` +
        `Phone: ${payload.phone}\n` +
        `Service Line: ${payload.serviceLine}\n` +
        `Focus Area: ${payload.focusArea}\n` +
        `Diagnosis Date: ${payload.diagnosisDate || "Not provided"}\n` +
        `Complaint: ${payload.complaintCategory}\n\n` +
        `Symptoms:\n${payload.symptoms}`,
      html: renderEmailTemplate({
        eyebrow: "Internal Notification",
        title: "New intake submission received",
        intro: [
          "A new intake submission has been received through the public form and is ready for review.",
        ],
        detailRows: [
          { label: "Record ID", value: record.recordId },
          { label: "Name", value: payload.fullName },
          { label: "Email", value: payload.email },
          { label: "Phone", value: payload.phone },
          { label: "Service Line", value: payload.serviceLine },
          { label: "Focus Area", value: payload.focusArea },
          { label: "Diagnosis Date", value: payload.diagnosisDate || "Not provided" },
          { label: "Complaint", value: payload.complaintCategory },
        ],
        bodyHtml:
          `<p style="margin:0 0 12px;color:#1b7b6d;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;font-weight:700;">Symptoms</p>` +
          renderMultilineHtmlBlock(payload.symptoms),
      }),
    });

    await logEmailResult({
      submissionType: "intake_submission",
      submissionId: record.id,
      mailType: "internal_notification",
      direction: "inbound-notification",
      recipient,
      subject: internalSubject,
      result,
    });
  }

  const acknowledgementResult = await sendMailgunEmail({
    to: payload.email,
    subject: acknowledgementSubject,
    text:
      `Hello ${payload.fullName},\n\n` +
      `Thank you for submitting your information to SYRI Research. Our team can now review your submission and follow up with you.\n\n` +
      `Record ID: ${record.recordId}\n` +
      `Service Line: ${payload.serviceLine}\n` +
      `Focus Area: ${payload.focusArea}\n` +
      `Diagnosis Date: ${payload.diagnosisDate || "Not provided"}` +
      portalAccessBlock +
      `\n\n` +
      `SYRI Research`,
    html: renderEmailTemplate({
      eyebrow: "Intake Submission",
      title: "We received your submission",
      intro: [
        `Hello ${payload.fullName},`,
        "Thank you for submitting your information to SYRI Research. Our team can now review your submission and follow up with you.",
      ],
      detailRows: [
        { label: "Record ID", value: record.recordId },
        { label: "Service Line", value: payload.serviceLine },
        { label: "Focus Area", value: payload.focusArea },
        { label: "Diagnosis Date", value: payload.diagnosisDate || "Not provided" },
      ],
      bodyHtml: portalAccess
        ? portalAccess.requiresPasswordSetup && portalAccess.setupUrl
          ? renderEmailParagraphs([
              "Patient Portal Access",
              "Use the secure link below to set your password and access your dashboard. This setup link expires in 30 minutes.",
            ]) +
            `<div style="margin:8px 0 18px;"><a href="${portalAccess.setupUrl}" style="display:inline-block;padding:13px 22px;border-radius:999px;background:linear-gradient(135deg,#167f72 0%,#2ba691 55%,#4fc3ab 100%);color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">Set Portal Password</a></div>`
          : renderEmailParagraphs([
              "Your patient portal account is ready.",
              `You can sign in here: ${portalAccess.loginUrl}`,
            ])
        : "",
      closing: ["SYRI Research Center"],
    }),
  });

  await logEmailResult({
    submissionType: "intake_submission",
    submissionId: record.id,
    mailType: "acknowledgement",
    direction: "outbound",
    recipient: payload.email,
    subject: acknowledgementSubject,
    result: acknowledgementResult,
  });
}

export async function sendContactResponseEmail(payload: {
  submissionId: number;
  recordId: string;
  recipientEmail: string;
  recipientName: string;
  actorStaffUserId: number;
  subject: string;
  body: string;
}) {
  const result = await sendMailgunEmail({
    to: payload.recipientEmail,
    subject: payload.subject,
    text:
      `Hello ${payload.recipientName},\n\n` +
      `${payload.body}\n\n` +
      `Reference: ${payload.recordId}\n\n` +
      `SYRI Research`,
    html: renderEmailTemplate({
      eyebrow: "Team Response",
      title: payload.subject,
      intro: [`Hello ${payload.recipientName},`],
      bodyHtml: renderMultilineHtmlBlock(payload.body),
      detailRows: [{ label: "Reference", value: payload.recordId }],
      closing: ["SYRI Research Center"],
    }),
  });

  await logEmailResult({
    submissionType: "contact_request",
    submissionId: payload.submissionId,
    mailType: "crm_response",
    direction: "outbound",
    recipient: payload.recipientEmail,
    subject: payload.subject,
    body: payload.body,
    actorStaffUserId: payload.actorStaffUserId,
    result,
  });

  return result;
}
