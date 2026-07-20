import { NextResponse } from "next/server";
import { getCrmSession, hashPassword, verifyPassword } from "@/lib/auth";
import { StaffUser, syncDatabase } from "@/lib/db";

export async function POST(request: Request) {
  const session = await getCrmSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const payload = (await request.json()) as {
    currentPassword?: string;
    newPassword?: string;
  };

  const currentPassword = payload.currentPassword || "";
  const newPassword = payload.newPassword || "";

  if (!currentPassword || newPassword.length < 8) {
    return NextResponse.json(
      { message: "Enter your current password and a new password with at least 8 characters." },
      { status: 400 },
    );
  }

  await syncDatabase();
  const user = await StaffUser.findByPk(session.userId);

  if (!user) {
    return NextResponse.json({ message: "User not found." }, { status: 404 });
  }

  const validPassword = await verifyPassword(currentPassword, String(user.get("passwordHash")));

  if (!validPassword) {
    return NextResponse.json({ message: "Current password is incorrect." }, { status: 400 });
  }

  const passwordHash = await hashPassword(newPassword);
  await user.update({ passwordHash });

  return NextResponse.json({ ok: true });
}
