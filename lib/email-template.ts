import { getAppBaseUrl } from "@/lib/password-reset";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderEmailParagraphs(lines: string[]) {
  return lines
    .filter(Boolean)
    .map(
      (line) =>
        `<p style="margin:0 0 14px;color:#35504b;font-size:15px;line-height:1.75;">${escapeHtml(line)}</p>`,
    )
    .join("");
}

export function renderEmailTemplate(options: {
  eyebrow?: string;
  title: string;
  intro?: string[];
  detailRows?: Array<{ label: string; value: string }>;
  bodyHtml?: string;
  ctaLabel?: string;
  ctaHref?: string;
  closing?: string[];
}) {
  const baseUrl = getAppBaseUrl();
  const detailRows = options.detailRows?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0 24px;border-collapse:separate;border-spacing:0;">
${options.detailRows
  .map(
    (row) => `  <tr>
    <td style="padding:12px 14px;border:1px solid #d9ece5;border-bottom:none;background:#f5fbf8;width:38%;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#1b7b6d;font-weight:700;">${escapeHtml(row.label)}</td>
    <td style="padding:12px 14px;border:1px solid #d9ece5;border-bottom:none;background:#ffffff;color:#16322d;font-size:14px;">${escapeHtml(row.value)}</td>
  </tr>`,
  )
  .join("\n")
  .replace(/border-bottom:none(?=[\s\S]*$)/, "border-bottom:1px solid #d9ece5")}
</table>`
    : "";

  const cta = options.ctaLabel && options.ctaHref
    ? `<div style="margin:26px 0 10px;">
  <a href="${escapeHtml(options.ctaHref)}" style="display:inline-block;padding:13px 22px;border-radius:999px;background:linear-gradient(135deg,#167f72 0%,#2ba691 55%,#4fc3ab 100%);color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">${escapeHtml(options.ctaLabel)}</a>
</div>`
    : "";

  const closing = options.closing?.length
    ? renderEmailParagraphs(options.closing)
    : `<p style="margin:24px 0 0;color:#35504b;font-size:15px;line-height:1.75;">SYRI Research Center</p>`;

  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:28px;background:#edf6f2;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:680px;margin:0 auto;border-collapse:separate;border-spacing:0;">
      <tr>
        <td style="padding:0;">
          <div style="overflow:hidden;border:1px solid #d5e7e1;border-radius:28px;background:#ffffff;box-shadow:0 22px 48px rgba(10,36,32,0.08);">
            <div style="padding:18px 24px;background:linear-gradient(135deg,#0d2320 0%,#173733 55%,#1b4d47 100%);">
              <div style="font-size:12px;letter-spacing:0.32em;text-transform:uppercase;color:#9adccc;">${escapeHtml(options.eyebrow || "SYRI Research Center")}</div>
              <div style="margin-top:10px;font-size:28px;line-height:1.2;font-weight:700;color:#ffffff;">${escapeHtml(options.title)}</div>
            </div>
            <div style="padding:28px 24px 30px;">
              ${renderEmailParagraphs(options.intro || [])}
              ${detailRows}
              ${options.bodyHtml || ""}
              ${cta}
              ${closing}
              <p style="margin:24px 0 0;color:#6a847f;font-size:13px;line-height:1.7;">
                Website:
                <a href="${escapeHtml(baseUrl)}" style="color:#1b7b6d;text-decoration:none;">${escapeHtml(baseUrl)}</a>
              </p>
            </div>
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderMultilineHtmlBlock(text: string) {
  return `<div style="margin:0 0 18px;padding:16px 18px;border:1px solid #d9ece5;border-radius:18px;background:#f7fcfa;color:#35504b;font-size:15px;line-height:1.8;white-space:pre-wrap;">${escapeHtml(
    text,
  ).replace(/\n/g, "<br />")}</div>`;
}
