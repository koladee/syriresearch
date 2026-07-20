import { NextResponse } from "next/server";
import { getCrmSession, hashPassword } from "@/lib/auth";
import { type EditableCrmFeature, getCrmAccessProfile } from "@/lib/crm-access";
import { createStaffUser } from "@/lib/crm-store";
import { StaffUser, syncDatabase } from "@/lib/db";

export async function POST(request: Request) {
  const session = await getCrmSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }
  const accessProfile = await getCrmAccessProfile(session);
  if (!accessProfile.isAdmin) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 403 });
  }

  const payload = (await request.json()) as {
    fullName?: string;
    email?: string;
    password?: string;
    role?: string;
    crmFeatures?: EditableCrmFeature[];
    intakeCategoryAccess?: string[];
  };

  const fullName = payload.fullName?.trim() || "";
  const email = payload.email?.trim().toLowerCase() || "";
  const password = payload.password || "";
  const role = payload.role?.trim() || "staff";

  if (!fullName || !email || password.length < 8) {
    return NextResponse.json(
      { message: "Enter a full name, valid email, and password with at least 8 characters." },
      { status: 400 },
    );
  }

  await syncDatabase();
  const existing = await StaffUser.findOne({ where: { email } });
  if (existing) {
    return NextResponse.json({ message: "A staff user with that email already exists." }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await createStaffUser({
    fullName,
    email,
    passwordHash,
    role,
    crmFeatures: payload.crmFeatures,
    intakeCategoryAccess: payload.intakeCategoryAccess,
  });

  return NextResponse.json({
    id: Number(user.get("id")),
    fullName: String(user.get("fullName")),
    email: String(user.get("email")),
    role: String(user.get("role")),
  });
}
