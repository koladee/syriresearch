import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { StaffUser, syncDatabase } from "@/lib/db";
import { createSessionToken, crmSessionCookieName } from "@/lib/session-token";

export async function POST(request: Request) {
  const payload = (await request.json()) as {
    fullName?: string;
    email?: string;
    password?: string;
  };

  await syncDatabase();

  const existingUsers = await StaffUser.count();
  if (existingUsers > 0) {
    return NextResponse.json({ message: "CRM setup has already been completed." }, { status: 409 });
  }

  const fullName = payload.fullName?.trim() || "";
  const email = payload.email?.trim().toLowerCase() || "";
  const password = payload.password || "";

  if (!fullName || !email || password.length < 8) {
    return NextResponse.json(
      { message: "Enter a full name, valid email address, and password with at least 8 characters." },
      { status: 400 },
    );
  }

  const passwordHash = await hashPassword(password);
  const user = await StaffUser.create({
    fullName,
    email,
    passwordHash,
    role: "admin",
  });

  const token = await createSessionToken({
    userId: Number(user.get("id")),
    email: String(user.get("email")),
    fullName: String(user.get("fullName")),
    role: String(user.get("role")),
  });

  const response = NextResponse.json({ ok: true });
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
