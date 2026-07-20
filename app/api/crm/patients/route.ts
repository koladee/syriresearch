import { NextResponse } from "next/server";
import { getCrmSession } from "@/lib/auth";
import { getCrmAccessProfile, hasCrmFeature } from "@/lib/crm-access";
import { createOrUpdatePatientRecord } from "@/lib/crm-store";

export async function POST(request: Request) {
  const session = await getCrmSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }
  const accessProfile = await getCrmAccessProfile(session);

  if (!hasCrmFeature(accessProfile, "patients")) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 403 });
  }

  const payload = (await request.json()) as {
    fullName?: string;
    email?: string;
  };

  const fullName = payload.fullName?.trim() || "";
  const email = payload.email?.trim().toLowerCase() || "";

  if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { message: "Enter a patient full name and valid email address." },
      { status: 400 },
    );
  }

  const result = await createOrUpdatePatientRecord({ fullName, email });

  return NextResponse.json(result);
}
