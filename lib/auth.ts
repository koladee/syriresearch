import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/crm-permissions";
import {
  crmSessionCookieName,
  patientSessionCookieName,
  type PatientSessionPayload,
  type SessionPayload,
  verifySessionToken,
} from "@/lib/session-token";

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export async function verifyPassword(password: string, hash: string) {
  const [salt, storedHash] = hash.split(":");

  if (!salt || !storedHash) {
    return false;
  }

  const derived = scryptSync(password, salt, 64);
  const stored = Buffer.from(storedHash, "hex");

  if (derived.length !== stored.length) {
    return false;
  }

  return timingSafeEqual(derived, stored);
}

export async function getCrmSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(crmSessionCookieName)?.value;

  if (!token) {
    return null;
  }

  try {
    return (await verifySessionToken(token)) as SessionPayload;
  } catch {
    return null;
  }
}

export async function getPatientSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(patientSessionCookieName)?.value;

  if (!token) {
    return null;
  }

  try {
    return (await verifySessionToken(token)) as PatientSessionPayload;
  } catch {
    return null;
  }
}

export async function requireCrmSession() {
  const session = await getCrmSession();

  if (!session) {
    redirect("/crm/login");
  }

  return session;
}

export async function requireAdminSession() {
  const session = await requireCrmSession();

  if (!isAdmin(session)) {
    redirect("/crm");
  }

  return session;
}

export async function requirePatientSession() {
  const session = await getPatientSession();

  if (!session) {
    redirect("/login");
  }

  return session;
}
