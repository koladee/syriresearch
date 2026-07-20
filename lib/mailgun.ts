import { Buffer } from "node:buffer";

type MailgunSendInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

type MailgunSendResult = {
  ok: boolean;
  status: "sent" | "failed" | "skipped";
  providerMessageId?: string | null;
  errorMessage?: string | null;
};

function getMailgunConfig() {
  const apiKey = process.env.MAILGUN_API_KEY || "";
  const domain = process.env.MAILGUN_DOMAIN || "";
  const fromEmail = process.env.MAILGUN_FROM_EMAIL || "";
  const fromName = process.env.MAILGUN_FROM_NAME || "SYRI Research";
  const baseUrl = process.env.MAILGUN_API_BASE_URL || "https://api.mailgun.net";
  const internalRecipients = (process.env.MAILGUN_INTERNAL_RECIPIENTS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  return {
    apiKey,
    domain,
    fromEmail,
    fromName,
    baseUrl,
    internalRecipients,
    isConfigured: Boolean(apiKey && domain && fromEmail),
  };
}

export function getInternalNotificationRecipients() {
  return getMailgunConfig().internalRecipients;
}

export function isMailgunConfigured() {
  return getMailgunConfig().isConfigured;
}

export async function sendMailgunEmail(input: MailgunSendInput): Promise<MailgunSendResult> {
  const config = getMailgunConfig();

  if (!config.isConfigured) {
    return {
      ok: false,
      status: "skipped",
      errorMessage: "Mailgun is not configured.",
      providerMessageId: null,
    };
  }

  try {
    const form = new FormData();
    form.append("from", `${config.fromName} <${config.fromEmail}>`);
    form.append("to", input.to);
    form.append("subject", input.subject);
    form.append("text", input.text);
    if (input.html) {
      form.append("html", input.html);
    }

    const response = await fetch(`${config.baseUrl}/v3/${config.domain}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`api:${config.apiKey}`).toString("base64")}`,
      },
      body: form,
    });

    const raw = (await response.text()) || "";

    if (!response.ok) {
      return {
        ok: false,
        status: "failed",
        providerMessageId: null,
        errorMessage: raw || "Mailgun request failed.",
      };
    }

    let providerMessageId: string | null = null;
    try {
      const parsed = JSON.parse(raw) as { id?: string };
      providerMessageId = parsed.id || null;
    } catch {
      providerMessageId = null;
    }

    return {
      ok: true,
      status: "sent",
      providerMessageId,
      errorMessage: null,
    };
  } catch (error) {
    return {
      ok: false,
      status: "failed",
      providerMessageId: null,
      errorMessage: error instanceof Error ? error.message : "Mailgun request failed.",
    };
  }
}
