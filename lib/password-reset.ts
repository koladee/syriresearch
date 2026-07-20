import { createHash, randomBytes } from "node:crypto";

export function createPasswordResetTokenValue() {
  return randomBytes(32).toString("hex");
}

export function hashPasswordResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function getAppBaseUrl() {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function getLoginUrl() {
  return `${getAppBaseUrl()}/login`;
}

export function getPasswordResetUrl(token: string) {
  return `${getAppBaseUrl()}/reset-password?token=${encodeURIComponent(token)}`;
}
