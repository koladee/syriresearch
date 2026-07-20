import { NextResponse } from "next/server";
import { getCrmSession, getPatientSession } from "@/lib/auth";
import { PatientUser, StaffUser, syncDatabase } from "@/lib/db";
import {
  createSessionToken,
  crmSessionCookieName,
  patientSessionCookieName,
} from "@/lib/session-token";

export async function POST(request: Request) {
  const payload = (await request.json()) as { target?: "crm" | "patient" };
  const target = payload.target;

  if (!target) {
    return NextResponse.json({ message: "Target is required." }, { status: 400 });
  }

  await syncDatabase();

  if (target === "patient") {
    const crmSession = await getCrmSession();
    if (!crmSession) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const patient = await PatientUser.findOne({ where: { email: crmSession.email } });
    if (!patient || !patient.get("passwordHash")) {
      return NextResponse.json({ message: "No linked patient account is available." }, { status: 404 });
    }

    const token = await createSessionToken({
      patientUserId: Number(patient.get("id")),
      email: String(patient.get("email")),
      fullName: String(patient.get("fullName")),
    });

    const response = NextResponse.json({ ok: true, redirectTo: "/patient/dashboard" });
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

  const patientSession = await getPatientSession();
  if (!patientSession) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const staff = await StaffUser.findOne({ where: { email: patientSession.email } });
  if (!staff) {
    return NextResponse.json({ message: "No linked staff account is available." }, { status: 404 });
  }

  const token = await createSessionToken({
    userId: Number(staff.get("id")),
    email: String(staff.get("email")),
    fullName: String(staff.get("fullName")),
    role: String(staff.get("role")),
  });

  const response = NextResponse.json({ ok: true, redirectTo: "/crm" });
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
