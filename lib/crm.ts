export const contactRequestStatuses = ["New", "In Review", "Responded", "Closed"] as const;
export const intakeSubmissionStatuses = ["New", "In Review", "Active Follow-Up", "Closed"] as const;
export const crmPriorityLevels = ["Urgent", "High", "Normal", "Low"] as const;

export type SubmissionKind = "contact_request" | "intake_submission";
export type DashboardSort = "newest" | "oldest";
