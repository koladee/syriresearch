import { createHmac, timingSafeEqual } from "node:crypto";

export const crmSessionCookieName = "syri_crm_session";
export const patientSessionCookieName = "syri_patient_session";

export type SessionPayload = {
  userId: number;
  email: string;
  fullName: string;
  role: string;
};

export type PatientSessionPayload = {
  patientUserId: number;
  email: string;
  fullName: string;
};

type StoredTokenPayload = (SessionPayload | PatientSessionPayload) & {
  iat: number;
  exp: number;
};

function getSessionSecret() {
  return process.env.CRM_SESSION_SECRET || "local-dev-secret-change-me";
}

function encodeBase64Url(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decodeBase64Url(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function signValue(value: string) {
  return createHmac("sha256", getSessionSecret()).update(value).digest("base64url");
}

export async function createSessionToken(payload: SessionPayload | PatientSessionPayload) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + 60 * 60 * 24 * 7;
  const body = encodeBase64Url(
    JSON.stringify({
      ...payload,
      iat: issuedAt,
      exp: expiresAt,
    } satisfies StoredTokenPayload),
  );
  const signature = signValue(body);

  return `${body}.${signature}`;
}

export async function verifySessionToken(token: string) {
  const [body, signature] = token.split(".");

  if (!body || !signature) {
    throw new Error("Invalid token.");
  }

  const expectedSignature = signValue(body);
  const givenSignature = Buffer.from(signature, "utf8");
  const expectedSignatureBuffer = Buffer.from(expectedSignature, "utf8");

  if (
    givenSignature.length !== expectedSignatureBuffer.length ||
    !timingSafeEqual(givenSignature, expectedSignatureBuffer)
  ) {
    throw new Error("Invalid signature.");
  }

  const payload = JSON.parse(decodeBase64Url(body)) as StoredTokenPayload;

  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error("Token expired.");
  }

  return payload;
}
