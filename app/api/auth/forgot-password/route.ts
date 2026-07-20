import { NextResponse } from "next/server";
import { PasswordResetToken, PatientUser, StaffUser, syncDatabase } from "@/lib/db";
import { renderEmailParagraphs, renderEmailTemplate } from "@/lib/email-template";
import { createPasswordResetTokenValue, getPasswordResetUrl, hashPasswordResetToken } from "@/lib/password-reset";
import { sendMailgunEmail } from "@/lib/mailgun";

export async function POST(request: Request) {
  const payload = (await request.json()) as { email?: string };
  const email = payload.email?.trim().toLowerCase() || "";

  if (!email) {
    return NextResponse.json({ message: "Email address is required." }, { status: 400 });
  }

  await syncDatabase();
  const [staffUser, patientUser] = await Promise.all([
    StaffUser.findOne({ where: { email } }),
    PatientUser.findOne({ where: { email } }),
  ]);

  if (!staffUser && !patientUser) {
    return NextResponse.json({ ok: true });
  }

  await PasswordResetToken.update(
    { usedAt: new Date() },
    { where: { email, usedAt: null } },
  );

  const rawToken = createPasswordResetTokenValue();
  const resetUrl = getPasswordResetUrl(rawToken);

  await PasswordResetToken.create({
    userId: staffUser ? Number(staffUser.get("id")) : null,
    email,
    tokenHash: hashPasswordResetToken(rawToken),
    expiresAt: new Date(Date.now() + 1000 * 60 * 30),
  });

  const mailResult = await sendMailgunEmail({
    to: email,
    subject: "SYRI account password reset",
    text:
      `A password reset was requested for your SYRI account.\n\n` +
      `Use the link below to set a new password:\n${resetUrl}\n\n` +
      `This link expires in 30 minutes.`,
    html: renderEmailTemplate({
      eyebrow: "Account Access",
      title: "Reset your password",
      intro: [
        "A password reset was requested for your SYRI account.",
        "Use the secure link below to set a new password. This link expires in 30 minutes.",
      ],
      bodyHtml:
        `<div style="margin:8px 0 18px;"><a href="${resetUrl}" style="display:inline-block;padding:13px 22px;border-radius:999px;background:linear-gradient(135deg,#167f72 0%,#2ba691 55%,#4fc3ab 100%);color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">Reset Password</a></div>` +
        renderEmailParagraphs([`If the button does not open, use this link: ${resetUrl}`]),
      closing: ["SYRI Research Center"],
    }),
  });

  return NextResponse.json({
    ok: true,
    previewResetUrl:
      mailResult.status === "skipped" || process.env.NODE_ENV !== "production" ? resetUrl : null,
  });
}
