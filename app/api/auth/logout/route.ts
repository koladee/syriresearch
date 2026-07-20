import { NextResponse } from "next/server";
import { crmSessionCookieName, patientSessionCookieName } from "@/lib/session-token";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  for (const cookieName of [crmSessionCookieName, patientSessionCookieName]) {
    response.cookies.set({
      name: cookieName,
      value: "",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
  }
  return response;
}
