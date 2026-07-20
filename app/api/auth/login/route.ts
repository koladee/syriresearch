import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth";
import { createCrmAccessProfile, getCrmLandingRoute } from "@/lib/crm-access";
import { PatientUser, StaffUser, syncDatabase } from "@/lib/db";
import {
  createSessionToken,
  crmSessionCookieName,
  patientSessionCookieName,
} from "@/lib/session-token";

export async function POST(request: Request) {
  const payload = (await request.json()) as {
    email?: string;
    password?: string;
  };

  await syncDatabase();

  const email = payload.email?.trim().toLowerCase() || "";
  const password = payload.password || "";

  if (!email || !password) {
    return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
  }

  const [staffUser, patientUser] = await Promise.all([
    StaffUser.findOne({ where: { email } }),
    PatientUser.findOne({ where: { email } }),
  ]);

  if (staffUser) {
    const passwordMatches = await verifyPassword(password, String(staffUser.get("passwordHash")));

    if (passwordMatches) {
      await staffUser.update({ lastLoginAt: new Date() });
      const accessProfile = createCrmAccessProfile({
        userId: Number(staffUser.get("id")),
        role: String(staffUser.get("role")),
        crmFeatures: staffUser.get("crmFeatures"),
        intakeCategoryAccess: staffUser.get("intakeCategoryAccess"),
      });

      const token = await createSessionToken({
        userId: Number(staffUser.get("id")),
        email: String(staffUser.get("email")),
        fullName: String(staffUser.get("fullName")),
        role: String(staffUser.get("role")),
      });

      const response = NextResponse.json({
        ok: true,
        redirectTo: getCrmLandingRoute(accessProfile),
        accountType: "staff",
      });
      response.cookies.set({
        name: crmSessionCookieName,
        value: token,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return response;
    }
  }

  if (patientUser && patientUser.get("passwordHash")) {
    const passwordMatches = await verifyPassword(password, String(patientUser.get("passwordHash")));

    if (passwordMatches) {
      await patientUser.update({ lastLoginAt: new Date() });

      const token = await createSessionToken({
        patientUserId: Number(patientUser.get("id")),
        email: String(patientUser.get("email")),
        fullName: String(patientUser.get("fullName")),
      });

      const response = NextResponse.json({
        ok: true,
        redirectTo: "/patient/dashboard",
        accountType: "patient",
      });
      response.cookies.set({
        name: patientSessionCookieName,
        value: token,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return response;
    }
  }

  return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
}
