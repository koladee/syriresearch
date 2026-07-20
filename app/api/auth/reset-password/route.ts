import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { PasswordResetToken, PatientUser, StaffUser, syncDatabase } from "@/lib/db";
import { hashPasswordResetToken } from "@/lib/password-reset";
import { Op } from "sequelize";

export async function POST(request: Request) {
  const payload = (await request.json()) as {
    token?: string;
    password?: string;
  };

  const token = payload.token || "";
  const password = payload.password || "";

  if (!token || password.length < 8) {
    return NextResponse.json(
      { message: "Enter a valid reset token and a password with at least 8 characters." },
      { status: 400 },
    );
  }

  await syncDatabase();
  const tokenHash = hashPasswordResetToken(token);
  const record = await PasswordResetToken.findOne({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: {
        [Op.gt]: new Date(),
      },
    },
  });

  if (!record) {
    return NextResponse.json({ message: "This reset link is invalid or has expired." }, { status: 400 });
  }

  const email = String(record.get("email"));
  const [staffUsers, patientUsers, passwordHash] = await Promise.all([
    StaffUser.findAll({ where: { email } }),
    PatientUser.findAll({ where: { email } }),
    hashPassword(password),
  ]);

  if (!staffUsers.length && !patientUsers.length) {
    return NextResponse.json({ message: "User not found." }, { status: 404 });
  }

  await Promise.all([
    ...staffUsers.map((user) => user.update({ passwordHash })),
    ...patientUsers.map((user) => user.update({ passwordHash })),
  ]);
  await record.update({ usedAt: new Date() });

  return NextResponse.json({ ok: true });
}
