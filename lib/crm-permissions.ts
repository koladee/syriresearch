import type { SessionPayload } from "@/lib/session-token";

export function isAdmin(session: SessionPayload) {
  return session.role === "admin";
}

export function canManageWorkflow(session: SessionPayload) {
  return isAdmin(session);
}

export function canManageStaff(session: SessionPayload) {
  return isAdmin(session);
}

export function canManagePatients(session: SessionPayload) {
  return session.role === "admin" || session.role === "staff";
}

export function canSendContactResponse(
  session: SessionPayload,
  assignedStaffUserId: number | null,
) {
  return isAdmin(session) || assignedStaffUserId === session.userId;
}

export function canAddInternalNotes(session: SessionPayload) {
  return session.role === "admin" || session.role === "staff";
}
