import { notFound } from "next/navigation";
import type { ContactRequestPayload } from "@/lib/contact-requests";
import {
  ContactRequest,
  EmailDispatch,
  IntakeSubmission,
  PatientUser,
  PasswordResetToken,
  StaffUser,
  SubmissionNote,
  SubmissionActivity,
  syncDatabase,
} from "@/lib/db";
import { Op } from "sequelize";
import type { DashboardSort, SubmissionKind } from "@/lib/crm";
import type { IntakePayload } from "@/lib/intake";
import {
  createPasswordResetTokenValue,
  getLoginUrl,
  getPasswordResetUrl,
  hashPasswordResetToken,
} from "@/lib/password-reset";
import type { CrmAccessProfile, EditableCrmFeature } from "@/lib/crm-access";
import {
  normalizeEditableCrmFeatures,
  normalizeIntakeCategoryAccess,
} from "@/lib/crm-access";

export type PatientPortalAccess = {
  email: string;
  loginUrl: string;
  setupUrl: string | null;
  requiresPasswordSetup: boolean;
};

export type CrmContactRequestRecord = {
  id: number;
  recordId: string;
  type: "contact_request";
  crmStatus: string;
  submittedAt: string;
  source: string;
  leadSource: string;
  fullName: string;
  email: string;
  phone: string;
  topic: string;
  preferredContactMethod: string;
  message: string;
  assignedStaffUserId: number | null;
  assignedStaffName: string | null;
  ownerStaffUserId: number | null;
  ownerStaffName: string | null;
  nextAction: string | null;
  dueDate: string | null;
  priorityLevel: string;
  categoryTag: string | null;
  closedReason: string | null;
  responseSummary: string | null;
  respondedAt: string | null;
};

export type CrmIntakeRecord = {
  id: number;
  recordId: string;
  type: "intake_submission";
  crmStatus: string;
  submittedAt: string;
  source: string;
  leadSource: string;
  fullName: string;
  email: string;
  phone: string;
  diagnosisDate: string | null;
  serviceLine: string;
  focusArea: string;
  complaintCategory: string;
  marketingSource: string;
  preferredContactMethod: string;
  symptoms: string;
  assignedStaffUserId: number | null;
  assignedStaffName: string | null;
  ownerStaffUserId: number | null;
  ownerStaffName: string | null;
  nextAction: string | null;
  dueDate: string | null;
  priorityLevel: string;
  categoryTag: string | null;
  closedReason: string | null;
};

export type CrmNoteRecord = {
  id: number;
  body: string;
  createdAt: string;
  authorName: string;
};

export type CrmActivityRecord = {
  id: number;
  body: string;
  eventType: string;
  createdAt: string;
  actorName: string | null;
};

export type CrmEmailDispatchRecord = {
  id: number;
  recipient: string;
  subject: string;
  body: string | null;
  status: string;
  direction: string;
  mailType: string;
  actorName: string | null;
  providerMessageId: string | null;
  errorMessage: string | null;
  createdAt: string;
};

export type CrmStaffOption = {
  id: number;
  fullName: string;
  email: string;
  role: string;
};

export type CrmPatientRecord = {
  id: number;
  fullName: string;
  email: string;
  hasPassword: boolean;
  portalStatus: "ready" | "setup_pending";
  contactRequestCount: number;
  intakeSubmissionCount: number;
  lastLoginAt: string | null;
  lastActivityAt: string | null;
  latestIntakeId: number | null;
  latestFocusArea: string | null;
  latestComplaintCategory: string | null;
  latestIntakeSubmittedAt: string | null;
  latestContactTopic: string | null;
  createdAt: string;
};

export function createRecordId(prefix: "CNT" | "INT") {
  return `SYRI-${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export async function ensurePatientUser(payload: { fullName: string; email: string }) {
  await syncDatabase();
  const email = payload.email.trim().toLowerCase();
  const fullName = payload.fullName.trim();
  const existing = await PatientUser.findOne({ where: { email } });

  if (existing) {
    if (fullName && String(existing.get("fullName")) !== fullName) {
      await existing.update({ fullName });
    }
    return existing;
  }

  return PatientUser.create({
    fullName,
    email,
    passwordHash: null,
  });
}

export async function preparePatientPortalAccess(emailInput: string): Promise<PatientPortalAccess | null> {
  await syncDatabase();
  const email = emailInput.trim().toLowerCase();
  const patient = await PatientUser.findOne({ where: { email } });

  if (!patient) {
    return null;
  }

  const loginUrl = getLoginUrl();
  const passwordHash = patient.get("passwordHash");

  if (passwordHash) {
    return {
      email,
      loginUrl,
      setupUrl: null,
      requiresPasswordSetup: false,
    };
  }

  await PasswordResetToken.update(
    { usedAt: new Date() },
    { where: { email, usedAt: null } },
  );

  const rawToken = createPasswordResetTokenValue();
  const setupUrl = getPasswordResetUrl(rawToken);

  await PasswordResetToken.create({
    userId: Number(patient.get("id")),
    email,
    tokenHash: hashPasswordResetToken(rawToken),
    expiresAt: new Date(Date.now() + 1000 * 60 * 30),
  });

  return {
    email,
    loginUrl,
    setupUrl,
    requiresPasswordSetup: true,
  };
}

export async function addContactRequest(payload: ContactRequestPayload) {
  await syncDatabase();
  await ensurePatientUser({ fullName: payload.fullName, email: payload.email });
  const record = await ContactRequest.create({
    recordId: createRecordId("CNT"),
    crmStatus: "New",
    priorityLevel: "Normal",
    categoryTag: payload.topic.trim(),
    source: "Website Contact Form",
    fullName: payload.fullName.trim(),
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    topic: payload.topic.trim(),
    preferredContactMethod: payload.preferredContactMethod.trim(),
    message: payload.message.trim(),
  });
  await createSubmissionActivity("contact_request", Number(record.get("id")), "created", null, "Contact request submitted through the website.");
  return record;
}

export async function addIntakeSubmission(payload: IntakePayload) {
  await syncDatabase();
  await ensurePatientUser({ fullName: payload.fullName, email: payload.email });
  const record = await IntakeSubmission.create({
    recordId: createRecordId("INT"),
    crmStatus: "New",
    priorityLevel: "Normal",
    categoryTag: payload.complaintCategory.trim(),
    source: "Website Intake Form",
    fullName: payload.fullName.trim(),
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    city: payload.city.trim(),
    state: payload.state.trim(),
    dateOfBirth: payload.dateOfBirth,
    diagnosisDate: payload.diagnosisDate.trim() || null,
    serviceLine: payload.serviceLine.trim(),
    focusArea: payload.focusArea.trim(),
    complaintCategory: payload.complaintCategory.trim(),
    symptoms: payload.symptoms.trim(),
    supportingDetails: payload.supportingDetails.trim(),
    preferredContactMethod: payload.preferredContactMethod.trim(),
    marketingSource: payload.marketingSource.trim(),
    fileNames: payload.fileNames,
    consentToContact: payload.consentToContact,
    acceptPrivacy: payload.acceptPrivacy,
  });
  await createSubmissionActivity("intake_submission", Number(record.get("id")), "created", null, "Intake submission received from the website.");
  return record;
}

export async function addStaffIntakeSubmission(
  patientUserId: number,
  payload: IntakePayload,
  actorStaffUserId: number,
) {
  await syncDatabase();
  const patient = await PatientUser.findByPk(patientUserId);

  if (!patient) {
    notFound();
  }

  const record = await IntakeSubmission.create({
    recordId: createRecordId("INT"),
    crmStatus: "New",
    priorityLevel: "Normal",
    categoryTag: payload.complaintCategory.trim(),
    source: "CRM Patient Intake",
    fullName: String(patient.get("fullName")),
    email: String(patient.get("email")),
    phone: payload.phone.trim(),
    city: payload.city.trim(),
    state: payload.state.trim(),
    dateOfBirth: payload.dateOfBirth,
    diagnosisDate: payload.diagnosisDate.trim() || null,
    serviceLine: payload.serviceLine.trim(),
    focusArea: payload.focusArea.trim(),
    complaintCategory: payload.complaintCategory.trim(),
    symptoms: payload.symptoms.trim(),
    supportingDetails: payload.supportingDetails.trim(),
    preferredContactMethod: payload.preferredContactMethod.trim(),
    marketingSource: payload.marketingSource.trim(),
    fileNames: payload.fileNames,
    consentToContact: payload.consentToContact,
    acceptPrivacy: payload.acceptPrivacy,
    ownerStaffUserId: actorStaffUserId,
  });

  await createSubmissionActivity(
    "intake_submission",
    Number(record.get("id")),
    "created",
    actorStaffUserId,
    "Intake submission created from the CRM for an enrolled patient.",
  );

  return record;
}

async function getStaffMap() {
  const staff = await StaffUser.findAll({ order: [["fullName", "ASC"]] });
  return new Map(
    staff.map((user) => [
      Number(user.get("id")),
      {
        id: Number(user.get("id")),
        fullName: String(user.get("fullName")),
        email: String(user.get("email")),
        role: String(user.get("role")),
      },
    ]),
  );
}

export async function getCrmDashboardData(filters?: {
  q?: string;
  status?: string;
  priority?: string;
  source?: string;
  category?: string;
  subcategory?: string;
  dateFrom?: string;
  dateTo?: string;
  submissionType?: SubmissionKind | "all";
  assigned?: string;
  sort?: DashboardSort;
}, accessProfile?: CrmAccessProfile) {
  await syncDatabase();

  const search = filters?.q?.trim();
  const sortOrder = filters?.sort === "oldest" ? "ASC" : "DESC";
  const assignedFilter = filters?.assigned || "all";
  const statusFilter = filters?.status || "all";
  const priorityFilter = filters?.priority || "all";
  const sourceFilter = filters?.source || "all";
  const categoryFilter = filters?.category || "all";
  const subcategoryFilter = filters?.subcategory || "all";
  const dateFromFilter = filters?.dateFrom?.trim();
  const dateToFilter = filters?.dateTo?.trim();

  const buildSharedWhere = (fieldMap?: {
    extra?: object;
    sourceField?: string;
    categoryField?: string;
    subcategoryField?: string;
  }) => {
    const where: Record<string | symbol, unknown> = {};

    if (statusFilter !== "all") {
      where.crmStatus = statusFilter;
    }

    if (priorityFilter !== "all") {
      where.priorityLevel = priorityFilter;
    }

    if (sourceFilter !== "all" && fieldMap?.sourceField) {
      where[fieldMap.sourceField] = sourceFilter;
    }

    if (categoryFilter !== "all" && fieldMap?.categoryField) {
      where[fieldMap.categoryField] = categoryFilter;
    }

    if (subcategoryFilter !== "all" && fieldMap?.subcategoryField) {
      where[fieldMap.subcategoryField] = subcategoryFilter;
    }

    if (assignedFilter === "assigned") {
      where.assignedStaffUserId = { [Op.ne]: null };
    }

    if (assignedFilter === "unassigned") {
      where.assignedStaffUserId = null;
    }

    if (dateFromFilter || dateToFilter) {
      const createdAt: Record<symbol, Date> = {};

      if (dateFromFilter) {
        createdAt[Op.gte] = new Date(`${dateFromFilter}T00:00:00.000Z`);
      }

      if (dateToFilter) {
        createdAt[Op.lte] = new Date(`${dateToFilter}T23:59:59.999Z`);
      }

      where.createdAt = createdAt;
    }

    if (search) {
      where[Op.or] = [
        { fullName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
        ...(fieldMap?.extra ? [fieldMap.extra] : []),
      ];
    }

    return where;
  };

  const [contactRequests, intakeSubmissions, staffMap] = await Promise.all([
    filters?.submissionType === "intake_submission"
      ? Promise.resolve([])
      : ContactRequest.findAll({
          where: buildSharedWhere(
            search ? { extra: { topic: { [Op.like]: `%${search}%` } }, sourceField: "source" } : { sourceField: "source" },
          ),
          order: [["createdAt", sortOrder]],
        }),
    filters?.submissionType === "contact_request"
      ? Promise.resolve([])
      : IntakeSubmission.findAll({
          where: buildSharedWhere(
            search
              ? {
                  extra: {
                    [Op.or]: [
                      { serviceLine: { [Op.like]: `%${search}%` } },
                      { focusArea: { [Op.like]: `%${search}%` } },
                      { complaintCategory: { [Op.like]: `%${search}%` } },
                    ],
                  },
                  sourceField: "marketingSource",
                  categoryField: "focusArea",
                  subcategoryField: "complaintCategory",
                }
              : {
                  sourceField: "marketingSource",
                  categoryField: "focusArea",
                  subcategoryField: "complaintCategory",
                },
          ),
          order: [["createdAt", sortOrder]],
        }),
    getStaffMap(),
  ]);

  const mappedContactRequests = contactRequests.map((record) => ({
    id: Number(record.get("id")),
    recordId: String(record.get("recordId")),
    type: "contact_request" as const,
    crmStatus: String(record.get("crmStatus")),
    submittedAt: String(record.get("createdAt")),
    source: String(record.get("source")),
    leadSource: String(record.get("source")),
    fullName: String(record.get("fullName")),
    email: String(record.get("email")),
    phone: String(record.get("phone")),
    topic: String(record.get("topic")),
    preferredContactMethod: String(record.get("preferredContactMethod")),
    message: String(record.get("message")),
    assignedStaffUserId: record.get("assignedStaffUserId")
      ? Number(record.get("assignedStaffUserId"))
      : null,
    assignedStaffName: record.get("assignedStaffUserId")
      ? staffMap.get(Number(record.get("assignedStaffUserId")))?.fullName || null
      : null,
    ownerStaffUserId: record.get("ownerStaffUserId")
      ? Number(record.get("ownerStaffUserId"))
      : null,
    ownerStaffName: record.get("ownerStaffUserId")
      ? staffMap.get(Number(record.get("ownerStaffUserId")))?.fullName || null
      : null,
    nextAction: record.get("nextAction") ? String(record.get("nextAction")) : null,
    dueDate: record.get("dueDate") ? String(record.get("dueDate")) : null,
    priorityLevel: String(record.get("priorityLevel")),
    categoryTag: record.get("categoryTag") ? String(record.get("categoryTag")) : null,
    closedReason: record.get("closedReason") ? String(record.get("closedReason")) : null,
    responseSummary: record.get("responseSummary")
      ? String(record.get("responseSummary"))
      : null,
    respondedAt: record.get("respondedAt") ? String(record.get("respondedAt")) : null,
  }));

  const mappedIntakeSubmissions = intakeSubmissions
    .map((record) => ({
      id: Number(record.get("id")),
      recordId: String(record.get("recordId")),
      type: "intake_submission" as const,
      crmStatus: String(record.get("crmStatus")),
      submittedAt: String(record.get("createdAt")),
      source: String(record.get("source")),
      leadSource: String(record.get("marketingSource")),
      fullName: String(record.get("fullName")),
      email: String(record.get("email")),
      phone: String(record.get("phone")),
      diagnosisDate: record.get("diagnosisDate") ? String(record.get("diagnosisDate")) : null,
      serviceLine: String(record.get("serviceLine")),
      focusArea: String(record.get("focusArea")),
      complaintCategory: String(record.get("complaintCategory")),
      marketingSource: String(record.get("marketingSource")),
      preferredContactMethod: String(record.get("preferredContactMethod")),
      symptoms: String(record.get("symptoms")),
      assignedStaffUserId: record.get("assignedStaffUserId")
        ? Number(record.get("assignedStaffUserId"))
        : null,
      assignedStaffName: record.get("assignedStaffUserId")
        ? staffMap.get(Number(record.get("assignedStaffUserId")))?.fullName || null
        : null,
      ownerStaffUserId: record.get("ownerStaffUserId")
        ? Number(record.get("ownerStaffUserId"))
        : null,
      ownerStaffName: record.get("ownerStaffUserId")
        ? staffMap.get(Number(record.get("ownerStaffUserId")))?.fullName || null
        : null,
      nextAction: record.get("nextAction") ? String(record.get("nextAction")) : null,
      dueDate: record.get("dueDate") ? String(record.get("dueDate")) : null,
      priorityLevel: String(record.get("priorityLevel")),
      categoryTag: record.get("categoryTag") ? String(record.get("categoryTag")) : null,
      closedReason: record.get("closedReason") ? String(record.get("closedReason")) : null,
    }))
    .filter((record) => !accessProfile || accessProfile.canAccessAllIntakeCategories || accessProfile.isAdmin || accessProfile.intakeCategoryAccess.includes(record.focusArea));

  return {
    contactRequests: mappedContactRequests,
    intakeSubmissions: mappedIntakeSubmissions,
    summary: {
      overdueCount: [...mappedContactRequests, ...mappedIntakeSubmissions].filter((record) => {
        return record.dueDate ? new Date(String(record.dueDate)).getTime() < Date.now() : false;
      }).length,
      unassignedCount: [...mappedContactRequests, ...mappedIntakeSubmissions].filter(
        (record) => !record.assignedStaffUserId,
      ).length,
    },
  };
}

export async function getCrmAuthState() {
  await syncDatabase();
  const staffUserCount = await StaffUser.count();
  return {
    hasUsers: staffUserCount > 0,
  };
}

export async function hasPatientAccessByEmail(email: string) {
  await syncDatabase();
  const patient = await PatientUser.findOne({ where: { email: email.trim().toLowerCase() } });
  return Boolean(patient && patient.get("passwordHash"));
}

export async function getPatientDashboardData(patientUserId: number) {
  await syncDatabase();
  const patient = await PatientUser.findByPk(patientUserId);

  if (!patient) {
    notFound();
  }

  const email = String(patient.get("email"));
  const [contactRequests, intakeSubmissions, staffAccount] = await Promise.all([
    ContactRequest.findAll({ where: { email }, order: [["createdAt", "DESC"]] }),
    IntakeSubmission.findAll({ where: { email }, order: [["createdAt", "DESC"]] }),
    StaffUser.findOne({ where: { email } }),
  ]);

  return {
    patient: {
      id: Number(patient.get("id")),
      fullName: String(patient.get("fullName")),
      email,
      hasPassword: Boolean(patient.get("passwordHash")),
      canSwitchToCrm: Boolean(staffAccount),
    },
    contactRequests: contactRequests.map((record) => ({
      id: Number(record.get("id")),
      recordId: String(record.get("recordId")),
      crmStatus: String(record.get("crmStatus")),
      topic: String(record.get("topic")),
      submittedAt: String(record.get("createdAt")),
      responseSummary: record.get("responseSummary")
        ? String(record.get("responseSummary"))
        : null,
    })),
    intakeSubmissions: intakeSubmissions.map((record) => ({
      id: Number(record.get("id")),
      recordId: String(record.get("recordId")),
      crmStatus: String(record.get("crmStatus")),
      diagnosisDate: record.get("diagnosisDate") ? String(record.get("diagnosisDate")) : null,
      serviceLine: String(record.get("serviceLine")),
      focusArea: String(record.get("focusArea")),
      complaintCategory: String(record.get("complaintCategory")),
      submittedAt: String(record.get("createdAt")),
      nextAction: record.get("nextAction") ? String(record.get("nextAction")) : null,
      dueDate: record.get("dueDate") ? String(record.get("dueDate")) : null,
    })),
  };
}

export async function getCrmStaffOptions(): Promise<CrmStaffOption[]> {
  await syncDatabase();
  const staff = await StaffUser.findAll({ order: [["fullName", "ASC"]] });
  return staff.map((user) => ({
    id: Number(user.get("id")),
    fullName: String(user.get("fullName")),
    email: String(user.get("email")),
    role: String(user.get("role")),
  }));
}

async function getActivityRecords(submissionType: SubmissionKind, submissionId: number, staff: CrmStaffOption[]) {
  const activities = await SubmissionActivity.findAll({
    where: { submissionType, submissionId },
    order: [["createdAt", "DESC"]],
  });

  const authorMap = new Map(staff.map((member) => [member.id, member]));

  return activities.map((activity) => ({
    id: Number(activity.get("id")),
    body: String(activity.get("body")),
    eventType: String(activity.get("eventType")),
    createdAt: String(activity.get("createdAt")),
    actorName: activity.get("actorStaffUserId")
      ? authorMap.get(Number(activity.get("actorStaffUserId")))?.fullName || null
      : null,
  }));
}

export async function getContactRequestById(id: number) {
  await syncDatabase();
  const [record, staff, notes, emailDispatches] = await Promise.all([
    ContactRequest.findByPk(id),
    getCrmStaffOptions(),
    SubmissionNote.findAll({
      where: { submissionType: "contact_request", submissionId: id },
      order: [["createdAt", "DESC"]],
    }),
    EmailDispatch.findAll({
      where: { submissionType: "contact_request", submissionId: id },
      order: [["createdAt", "DESC"]],
    }),
  ]);

  if (!record) {
    notFound();
  }

  const authorMap = new Map(staff.map((member) => [member.id, member]));
  const assignedId = record.get("assignedStaffUserId")
    ? Number(record.get("assignedStaffUserId"))
    : null;

  const activities = await getActivityRecords("contact_request", id, staff);

  return {
    record: {
      id: Number(record.get("id")),
      recordId: String(record.get("recordId")),
      crmStatus: String(record.get("crmStatus")),
      source: String(record.get("source")),
      leadSource: String(record.get("source")),
      fullName: String(record.get("fullName")),
      email: String(record.get("email")),
      phone: String(record.get("phone")),
      topic: String(record.get("topic")),
      preferredContactMethod: String(record.get("preferredContactMethod")),
      message: String(record.get("message")),
      assignedStaffUserId: assignedId,
      assignedStaffName: assignedId ? authorMap.get(assignedId)?.fullName || null : null,
      ownerStaffUserId: record.get("ownerStaffUserId")
        ? Number(record.get("ownerStaffUserId"))
        : null,
      ownerStaffName: record.get("ownerStaffUserId")
        ? authorMap.get(Number(record.get("ownerStaffUserId")))?.fullName || null
        : null,
      nextAction: record.get("nextAction") ? String(record.get("nextAction")) : null,
      dueDate: record.get("dueDate") ? String(record.get("dueDate")) : null,
      priorityLevel: String(record.get("priorityLevel")),
      categoryTag: record.get("categoryTag") ? String(record.get("categoryTag")) : null,
      closedReason: record.get("closedReason") ? String(record.get("closedReason")) : null,
      responseSummary: record.get("responseSummary")
        ? String(record.get("responseSummary"))
        : null,
      respondedAt: record.get("respondedAt") ? String(record.get("respondedAt")) : null,
      submittedAt: String(record.get("createdAt")),
    },
    notes: notes.map((note) => ({
      id: Number(note.get("id")),
      body: String(note.get("body")),
      createdAt: String(note.get("createdAt")),
      authorName:
        authorMap.get(Number(note.get("authorStaffUserId")))?.fullName || "Staff Member",
    })),
    activities,
    emailDispatches: emailDispatches.map((dispatch) => ({
      id: Number(dispatch.get("id")),
      recipient: String(dispatch.get("recipient")),
      subject: String(dispatch.get("subject")),
      body: dispatch.get("body") ? String(dispatch.get("body")) : null,
      status: String(dispatch.get("status")),
      direction: String(dispatch.get("direction")),
      mailType: String(dispatch.get("mailType")),
      actorName: dispatch.get("actorStaffUserId")
        ? authorMap.get(Number(dispatch.get("actorStaffUserId")))?.fullName || null
        : null,
      providerMessageId: dispatch.get("providerMessageId")
        ? String(dispatch.get("providerMessageId"))
        : null,
      errorMessage: dispatch.get("errorMessage") ? String(dispatch.get("errorMessage")) : null,
      createdAt: String(dispatch.get("createdAt")),
    })),
    staff,
  };
}

export async function getIntakeSubmissionById(id: number) {
  await syncDatabase();
  const [record, staff, notes, emailDispatches] = await Promise.all([
    IntakeSubmission.findByPk(id),
    getCrmStaffOptions(),
    SubmissionNote.findAll({
      where: { submissionType: "intake_submission", submissionId: id },
      order: [["createdAt", "DESC"]],
    }),
    EmailDispatch.findAll({
      where: { submissionType: "intake_submission", submissionId: id },
      order: [["createdAt", "DESC"]],
    }),
  ]);

  if (!record) {
    notFound();
  }

  const authorMap = new Map(staff.map((member) => [member.id, member]));
  const assignedId = record.get("assignedStaffUserId")
    ? Number(record.get("assignedStaffUserId"))
    : null;

  const activities = await getActivityRecords("intake_submission", id, staff);

  return {
    record: {
      id: Number(record.get("id")),
      recordId: String(record.get("recordId")),
      crmStatus: String(record.get("crmStatus")),
      source: String(record.get("source")),
      leadSource: String(record.get("marketingSource")),
      fullName: String(record.get("fullName")),
      email: String(record.get("email")),
      phone: String(record.get("phone")),
      city: String(record.get("city")),
      state: String(record.get("state")),
      dateOfBirth: String(record.get("dateOfBirth")),
      diagnosisDate: record.get("diagnosisDate") ? String(record.get("diagnosisDate")) : null,
      serviceLine: String(record.get("serviceLine")),
      focusArea: String(record.get("focusArea")),
      complaintCategory: String(record.get("complaintCategory")),
      marketingSource: String(record.get("marketingSource")),
      preferredContactMethod: String(record.get("preferredContactMethod")),
      symptoms: String(record.get("symptoms")),
      supportingDetails: String(record.get("supportingDetails")),
      fileNames: Array.isArray(record.get("fileNames")) ? (record.get("fileNames") as string[]) : [],
      assignedStaffUserId: assignedId,
      assignedStaffName: assignedId ? authorMap.get(assignedId)?.fullName || null : null,
      ownerStaffUserId: record.get("ownerStaffUserId")
        ? Number(record.get("ownerStaffUserId"))
        : null,
      ownerStaffName: record.get("ownerStaffUserId")
        ? authorMap.get(Number(record.get("ownerStaffUserId")))?.fullName || null
        : null,
      nextAction: record.get("nextAction") ? String(record.get("nextAction")) : null,
      dueDate: record.get("dueDate") ? String(record.get("dueDate")) : null,
      priorityLevel: String(record.get("priorityLevel")),
      categoryTag: record.get("categoryTag") ? String(record.get("categoryTag")) : null,
      closedReason: record.get("closedReason") ? String(record.get("closedReason")) : null,
      submittedAt: String(record.get("createdAt")),
    },
    notes: notes.map((note) => ({
      id: Number(note.get("id")),
      body: String(note.get("body")),
      createdAt: String(note.get("createdAt")),
      authorName:
        authorMap.get(Number(note.get("authorStaffUserId")))?.fullName || "Staff Member",
    })),
    activities,
    emailDispatches: emailDispatches.map((dispatch) => ({
      id: Number(dispatch.get("id")),
      recipient: String(dispatch.get("recipient")),
      subject: String(dispatch.get("subject")),
      body: dispatch.get("body") ? String(dispatch.get("body")) : null,
      status: String(dispatch.get("status")),
      direction: String(dispatch.get("direction")),
      mailType: String(dispatch.get("mailType")),
      actorName: dispatch.get("actorStaffUserId")
        ? authorMap.get(Number(dispatch.get("actorStaffUserId")))?.fullName || null
        : null,
      providerMessageId: dispatch.get("providerMessageId")
        ? String(dispatch.get("providerMessageId"))
        : null,
      errorMessage: dispatch.get("errorMessage") ? String(dispatch.get("errorMessage")) : null,
      createdAt: String(dispatch.get("createdAt")),
    })),
    staff,
  };
}

export async function updateContactRequestRecord(
  id: number,
  payload: {
    crmStatus?: string;
    assignedStaffUserId?: number | null;
    ownerStaffUserId?: number | null;
    nextAction?: string | null;
    dueDate?: string | null;
    priorityLevel?: string;
    categoryTag?: string | null;
    closedReason?: string | null;
    responseSummary?: string | null;
  },
  actorStaffUserId?: number,
) {
  await syncDatabase();
  const record = await ContactRequest.findByPk(id);
  if (!record) {
    notFound();
  }

  const previousStatus = String(record.get("crmStatus"));
  const previousAssignedStaffUserId = record.get("assignedStaffUserId")
    ? Number(record.get("assignedStaffUserId"))
    : null;
  const previousOwnerStaffUserId = record.get("ownerStaffUserId")
    ? Number(record.get("ownerStaffUserId"))
    : null;
  const previousNextAction = record.get("nextAction") ? String(record.get("nextAction")) : null;
  const previousDueDate = record.get("dueDate") ? String(record.get("dueDate")) : null;
  const previousPriorityLevel = String(record.get("priorityLevel"));
  const previousCategoryTag = record.get("categoryTag") ? String(record.get("categoryTag")) : null;
  const previousClosedReason = record.get("closedReason")
    ? String(record.get("closedReason"))
    : null;
  const previousResponseSummary = record.get("responseSummary")
    ? String(record.get("responseSummary"))
    : null;

  const nextValues: Record<string, unknown> = {};

  if (payload.crmStatus !== undefined) {
    nextValues.crmStatus = payload.crmStatus;
  }
  if (payload.assignedStaffUserId !== undefined) {
    nextValues.assignedStaffUserId = payload.assignedStaffUserId;
  }
  if (payload.ownerStaffUserId !== undefined) {
    nextValues.ownerStaffUserId = payload.ownerStaffUserId;
  }
  if (payload.nextAction !== undefined) {
    nextValues.nextAction = payload.nextAction || null;
  }
  if (payload.dueDate !== undefined) {
    nextValues.dueDate = payload.dueDate || null;
  }
  if (payload.priorityLevel !== undefined) {
    nextValues.priorityLevel = payload.priorityLevel;
  }
  if (payload.categoryTag !== undefined) {
    nextValues.categoryTag = payload.categoryTag || null;
  }
  if (payload.closedReason !== undefined) {
    nextValues.closedReason = payload.closedReason || null;
  }
  if (payload.responseSummary !== undefined) {
    nextValues.responseSummary = payload.responseSummary;
    nextValues.respondedAt = payload.responseSummary ? new Date() : null;
    if (payload.responseSummary) {
      nextValues.crmStatus = "Responded";
    }
  }

  await record.update(nextValues);

  if (payload.crmStatus !== undefined && payload.crmStatus !== previousStatus) {
    await createSubmissionActivity(
      "contact_request",
      id,
      "status_changed",
      actorStaffUserId || null,
      `Status changed from ${previousStatus} to ${payload.crmStatus}.`,
    );
  }

  if (payload.assignedStaffUserId !== undefined && payload.assignedStaffUserId !== previousAssignedStaffUserId) {
    const staff = payload.assignedStaffUserId ? await StaffUser.findByPk(payload.assignedStaffUserId) : null;
    await createSubmissionActivity(
      "contact_request",
      id,
      "assignment_changed",
      actorStaffUserId || null,
      payload.assignedStaffUserId
        ? `Assigned to ${staff ? String(staff.get("fullName")) : "staff member"}.`
        : "Assignment cleared.",
    );
  }

  if (payload.ownerStaffUserId !== undefined && payload.ownerStaffUserId !== previousOwnerStaffUserId) {
    const staff = payload.ownerStaffUserId ? await StaffUser.findByPk(payload.ownerStaffUserId) : null;
    await createSubmissionActivity(
      "contact_request",
      id,
      "owner_changed",
      actorStaffUserId || null,
      payload.ownerStaffUserId
        ? `Owner set to ${staff ? String(staff.get("fullName")) : "staff member"}.`
        : "Owner cleared.",
    );
  }

  if (payload.nextAction !== undefined && payload.nextAction !== previousNextAction) {
    await createSubmissionActivity(
      "contact_request",
      id,
      "next_action_changed",
      actorStaffUserId || null,
      payload.nextAction ? `Next action updated to: ${payload.nextAction}` : "Next action cleared.",
    );
  }

  if (payload.dueDate !== undefined && payload.dueDate !== previousDueDate) {
    await createSubmissionActivity(
      "contact_request",
      id,
      "due_date_changed",
      actorStaffUserId || null,
      payload.dueDate ? `Due date updated to ${payload.dueDate}.` : "Due date cleared.",
    );
  }

  if (payload.priorityLevel !== undefined && payload.priorityLevel !== previousPriorityLevel) {
    await createSubmissionActivity(
      "contact_request",
      id,
      "priority_changed",
      actorStaffUserId || null,
      `Priority changed from ${previousPriorityLevel} to ${payload.priorityLevel}.`,
    );
  }

  if (payload.categoryTag !== undefined && payload.categoryTag !== previousCategoryTag) {
    await createSubmissionActivity(
      "contact_request",
      id,
      "category_changed",
      actorStaffUserId || null,
      payload.categoryTag ? `Category updated to ${payload.categoryTag}.` : "Category cleared.",
    );
  }

  if (payload.closedReason !== undefined && payload.closedReason !== previousClosedReason) {
    await createSubmissionActivity(
      "contact_request",
      id,
      "closed_reason_changed",
      actorStaffUserId || null,
      payload.closedReason ? "Closed reason updated." : "Closed reason cleared.",
    );
  }

  if (payload.responseSummary !== undefined && payload.responseSummary !== previousResponseSummary) {
    await createSubmissionActivity(
      "contact_request",
      id,
      "response_saved",
      actorStaffUserId || null,
      payload.responseSummary ? "Response log updated." : "Response log cleared.",
    );
  }

  return record;
}

export async function updateIntakeSubmissionRecord(
  id: number,
  payload: {
    crmStatus?: string;
    assignedStaffUserId?: number | null;
    ownerStaffUserId?: number | null;
    nextAction?: string | null;
    dueDate?: string | null;
    priorityLevel?: string;
    categoryTag?: string | null;
    closedReason?: string | null;
  },
  actorStaffUserId?: number,
) {
  await syncDatabase();
  const record = await IntakeSubmission.findByPk(id);
  if (!record) {
    notFound();
  }

  const previousStatus = String(record.get("crmStatus"));
  const previousAssignedStaffUserId = record.get("assignedStaffUserId")
    ? Number(record.get("assignedStaffUserId"))
    : null;
  const previousOwnerStaffUserId = record.get("ownerStaffUserId")
    ? Number(record.get("ownerStaffUserId"))
    : null;
  const previousNextAction = record.get("nextAction") ? String(record.get("nextAction")) : null;
  const previousDueDate = record.get("dueDate") ? String(record.get("dueDate")) : null;
  const previousPriorityLevel = String(record.get("priorityLevel"));
  const previousCategoryTag = record.get("categoryTag") ? String(record.get("categoryTag")) : null;
  const previousClosedReason = record.get("closedReason")
    ? String(record.get("closedReason"))
    : null;

  const nextValues: Record<string, unknown> = {};

  if (payload.crmStatus !== undefined) {
    nextValues.crmStatus = payload.crmStatus;
  }
  if (payload.assignedStaffUserId !== undefined) {
    nextValues.assignedStaffUserId = payload.assignedStaffUserId;
  }
  if (payload.ownerStaffUserId !== undefined) {
    nextValues.ownerStaffUserId = payload.ownerStaffUserId;
  }
  if (payload.nextAction !== undefined) {
    nextValues.nextAction = payload.nextAction || null;
  }
  if (payload.dueDate !== undefined) {
    nextValues.dueDate = payload.dueDate || null;
  }
  if (payload.priorityLevel !== undefined) {
    nextValues.priorityLevel = payload.priorityLevel;
  }
  if (payload.categoryTag !== undefined) {
    nextValues.categoryTag = payload.categoryTag || null;
  }
  if (payload.closedReason !== undefined) {
    nextValues.closedReason = payload.closedReason || null;
  }

  await record.update(nextValues);

  if (payload.crmStatus !== undefined && payload.crmStatus !== previousStatus) {
    await createSubmissionActivity(
      "intake_submission",
      id,
      "status_changed",
      actorStaffUserId || null,
      `Status changed from ${previousStatus} to ${payload.crmStatus}.`,
    );
  }

  if (payload.assignedStaffUserId !== undefined && payload.assignedStaffUserId !== previousAssignedStaffUserId) {
    const staff = payload.assignedStaffUserId ? await StaffUser.findByPk(payload.assignedStaffUserId) : null;
    await createSubmissionActivity(
      "intake_submission",
      id,
      "assignment_changed",
      actorStaffUserId || null,
      payload.assignedStaffUserId
        ? `Assigned to ${staff ? String(staff.get("fullName")) : "staff member"}.`
        : "Assignment cleared.",
    );
  }

  if (payload.ownerStaffUserId !== undefined && payload.ownerStaffUserId !== previousOwnerStaffUserId) {
    const staff = payload.ownerStaffUserId ? await StaffUser.findByPk(payload.ownerStaffUserId) : null;
    await createSubmissionActivity(
      "intake_submission",
      id,
      "owner_changed",
      actorStaffUserId || null,
      payload.ownerStaffUserId
        ? `Owner set to ${staff ? String(staff.get("fullName")) : "staff member"}.`
        : "Owner cleared.",
    );
  }

  if (payload.nextAction !== undefined && payload.nextAction !== previousNextAction) {
    await createSubmissionActivity(
      "intake_submission",
      id,
      "next_action_changed",
      actorStaffUserId || null,
      payload.nextAction ? `Next action updated to: ${payload.nextAction}` : "Next action cleared.",
    );
  }

  if (payload.dueDate !== undefined && payload.dueDate !== previousDueDate) {
    await createSubmissionActivity(
      "intake_submission",
      id,
      "due_date_changed",
      actorStaffUserId || null,
      payload.dueDate ? `Due date updated to ${payload.dueDate}.` : "Due date cleared.",
    );
  }

  if (payload.priorityLevel !== undefined && payload.priorityLevel !== previousPriorityLevel) {
    await createSubmissionActivity(
      "intake_submission",
      id,
      "priority_changed",
      actorStaffUserId || null,
      `Priority changed from ${previousPriorityLevel} to ${payload.priorityLevel}.`,
    );
  }

  if (payload.categoryTag !== undefined && payload.categoryTag !== previousCategoryTag) {
    await createSubmissionActivity(
      "intake_submission",
      id,
      "category_changed",
      actorStaffUserId || null,
      payload.categoryTag ? `Category updated to ${payload.categoryTag}.` : "Category cleared.",
    );
  }

  if (payload.closedReason !== undefined && payload.closedReason !== previousClosedReason) {
    await createSubmissionActivity(
      "intake_submission",
      id,
      "closed_reason_changed",
      actorStaffUserId || null,
      payload.closedReason ? "Closed reason updated." : "Closed reason cleared.",
    );
  }

  return record;
}

export async function addSubmissionNote(
  submissionType: SubmissionKind,
  submissionId: number,
  authorStaffUserId: number,
  body: string,
) {
  await syncDatabase();
  const note = await SubmissionNote.create({
    submissionType,
    submissionId,
    authorStaffUserId,
    body: body.trim(),
  });
  await createSubmissionActivity(
    submissionType,
    submissionId,
    "note_added",
    authorStaffUserId,
    "Internal note added.",
  );
  return note;
}

export async function createSubmissionActivity(
  submissionType: SubmissionKind,
  submissionId: number,
  eventType: string,
  actorStaffUserId: number | null,
  body: string,
) {
  await syncDatabase();
  return SubmissionActivity.create({
    submissionType,
    submissionId,
    eventType,
    actorStaffUserId,
    body,
  });
}

export async function createEmailDispatch(payload: {
  submissionType: SubmissionKind | null;
  submissionId: number | null;
  mailType: string;
  direction: string;
  recipient: string;
  subject: string;
  body?: string | null;
  actorStaffUserId?: number | null;
  status: string;
  providerMessageId?: string | null;
  errorMessage?: string | null;
}) {
  await syncDatabase();
  return EmailDispatch.create({
    submissionType: payload.submissionType,
    submissionId: payload.submissionId,
    mailType: payload.mailType,
    direction: payload.direction,
    recipient: payload.recipient,
    subject: payload.subject,
    body: payload.body || null,
    actorStaffUserId: payload.actorStaffUserId || null,
    status: payload.status,
    providerMessageId: payload.providerMessageId || null,
    errorMessage: payload.errorMessage || null,
  });
}

export async function createStaffUser(payload: {
  fullName: string;
  email: string;
  passwordHash: string;
  role?: string;
  crmFeatures?: EditableCrmFeature[];
  intakeCategoryAccess?: string[];
}) {
  await syncDatabase();
  const role = payload.role || "staff";
  return StaffUser.create({
    fullName: payload.fullName.trim(),
    email: payload.email.trim().toLowerCase(),
    passwordHash: payload.passwordHash,
    role,
    crmFeatures: normalizeEditableCrmFeatures(role, payload.crmFeatures),
    intakeCategoryAccess: normalizeIntakeCategoryAccess(role, payload.intakeCategoryAccess),
  });
}

export async function getStaffDirectory() {
  await syncDatabase();
  const staff = await StaffUser.findAll({ order: [["createdAt", "DESC"]] });
  return staff.map((user) => ({
    id: Number(user.get("id")),
    fullName: String(user.get("fullName")),
    email: String(user.get("email")),
    role: String(user.get("role")),
    crmFeatures: normalizeEditableCrmFeatures(String(user.get("role")), user.get("crmFeatures")),
    intakeCategoryAccess: normalizeIntakeCategoryAccess(
      String(user.get("role")),
      user.get("intakeCategoryAccess"),
    ),
    lastLoginAt: user.get("lastLoginAt") ? String(user.get("lastLoginAt")) : null,
    createdAt: String(user.get("createdAt")),
  }));
}

export async function updateStaffUserAccess(
  id: number,
  payload: {
    role?: string;
    crmFeatures?: EditableCrmFeature[];
    intakeCategoryAccess?: string[];
  },
) {
  await syncDatabase();
  const staffUser = await StaffUser.findByPk(id);

  if (!staffUser) {
    notFound();
  }

  const nextRole = payload.role?.trim() || String(staffUser.get("role")) || "staff";

  await staffUser.update({
    role: nextRole,
    crmFeatures:
      payload.crmFeatures !== undefined
        ? normalizeEditableCrmFeatures(nextRole, payload.crmFeatures)
        : normalizeEditableCrmFeatures(nextRole, staffUser.get("crmFeatures")),
    intakeCategoryAccess:
      payload.intakeCategoryAccess !== undefined
        ? normalizeIntakeCategoryAccess(nextRole, payload.intakeCategoryAccess)
        : normalizeIntakeCategoryAccess(nextRole, staffUser.get("intakeCategoryAccess")),
  });

  return staffUser;
}

export async function createOrUpdatePatientRecord(payload: {
  fullName: string;
  email: string;
}) {
  const patient = await ensurePatientUser(payload);
  const portalAccess = await preparePatientPortalAccess(payload.email);

  return {
    patient: {
      id: Number(patient.get("id")),
      fullName: String(patient.get("fullName")),
      email: String(patient.get("email")),
      hasPassword: Boolean(patient.get("passwordHash")),
      lastLoginAt: patient.get("lastLoginAt") ? String(patient.get("lastLoginAt")) : null,
      createdAt: String(patient.get("createdAt")),
    },
    portalAccess,
  };
}

export async function getPatientDirectory(): Promise<CrmPatientRecord[]> {
  await syncDatabase();
  const patients = await PatientUser.findAll({ order: [["createdAt", "DESC"]] });
  const [contactRequests, intakeSubmissions] = await Promise.all([
    ContactRequest.findAll({ order: [["createdAt", "DESC"]] }),
    IntakeSubmission.findAll({ order: [["createdAt", "DESC"]] }),
  ]);

  const metrics = new Map<
    string,
    { contactRequestCount: number; intakeSubmissionCount: number; lastActivityAt: string | null }
  >();

  for (const record of contactRequests) {
    const email = String(record.get("email")).trim().toLowerCase();
    const current = metrics.get(email) || {
      contactRequestCount: 0,
      intakeSubmissionCount: 0,
      lastActivityAt: null,
    };
    const createdAt = String(record.get("createdAt"));
    metrics.set(email, {
      ...current,
      contactRequestCount: current.contactRequestCount + 1,
      lastActivityAt:
        !current.lastActivityAt || new Date(createdAt) > new Date(current.lastActivityAt)
          ? createdAt
          : current.lastActivityAt,
    });
  }

  for (const record of intakeSubmissions) {
    const email = String(record.get("email")).trim().toLowerCase();
    const current = metrics.get(email) || {
      contactRequestCount: 0,
      intakeSubmissionCount: 0,
      lastActivityAt: null,
    };
    const createdAt = String(record.get("createdAt"));
    metrics.set(email, {
      ...current,
      intakeSubmissionCount: current.intakeSubmissionCount + 1,
      lastActivityAt:
        !current.lastActivityAt || new Date(createdAt) > new Date(current.lastActivityAt)
          ? createdAt
          : current.lastActivityAt,
    });
  }

  return patients.map((patient) => {
    const email = String(patient.get("email")).trim().toLowerCase();
    const metric = metrics.get(email);
    const latestIntake = intakeSubmissions.find(
      (record) => String(record.get("email")).trim().toLowerCase() === email,
    );
    const latestContact = contactRequests.find(
      (record) => String(record.get("email")).trim().toLowerCase() === email,
    );

    return {
      id: Number(patient.get("id")),
      fullName: String(patient.get("fullName")),
      email: String(patient.get("email")),
      hasPassword: Boolean(patient.get("passwordHash")),
      portalStatus: patient.get("passwordHash") ? "ready" : "setup_pending",
      contactRequestCount: metric?.contactRequestCount || 0,
      intakeSubmissionCount: metric?.intakeSubmissionCount || 0,
      lastLoginAt: patient.get("lastLoginAt") ? String(patient.get("lastLoginAt")) : null,
      lastActivityAt: metric?.lastActivityAt || null,
      latestIntakeId: latestIntake ? Number(latestIntake.get("id")) : null,
      latestFocusArea: latestIntake ? String(latestIntake.get("focusArea")) : null,
      latestComplaintCategory: latestIntake ? String(latestIntake.get("complaintCategory")) : null,
      latestIntakeSubmittedAt: latestIntake ? String(latestIntake.get("createdAt")) : null,
      latestContactTopic: latestContact ? String(latestContact.get("topic")) : null,
      createdAt: String(patient.get("createdAt")),
    };
  });
}

export async function getPatientByIdForCrm(patientUserId: number) {
  await syncDatabase();
  const patient = await PatientUser.findByPk(patientUserId);

  if (!patient) {
    notFound();
  }

  const email = String(patient.get("email"));
  const [contactRequestCount, intakeSubmissionCount, contactRequests, intakeSubmissions, latestIntake] =
    await Promise.all([
      ContactRequest.count({ where: { email } }),
      IntakeSubmission.count({ where: { email } }),
      ContactRequest.findAll({ where: { email }, order: [["createdAt", "DESC"]], limit: 3 }),
      IntakeSubmission.findAll({ where: { email }, order: [["createdAt", "DESC"]], limit: 3 }),
      IntakeSubmission.findOne({ where: { email }, order: [["createdAt", "DESC"]] }),
    ]);

  return {
    id: Number(patient.get("id")),
    fullName: String(patient.get("fullName")),
    email,
    hasPassword: Boolean(patient.get("passwordHash")),
    portalStatus: patient.get("passwordHash") ? "ready" : "setup_pending",
    lastLoginAt: patient.get("lastLoginAt") ? String(patient.get("lastLoginAt")) : null,
    createdAt: String(patient.get("createdAt")),
    contactRequestCount,
    intakeSubmissionCount,
    recentContacts: contactRequests.map((record) => ({
      id: Number(record.get("id")),
      topic: String(record.get("topic")),
      crmStatus: String(record.get("crmStatus")),
      submittedAt: String(record.get("createdAt")),
    })),
    recentIntakes: intakeSubmissions.map((record) => ({
      id: Number(record.get("id")),
      serviceLine: String(record.get("serviceLine")),
      focusArea: String(record.get("focusArea")),
      complaintCategory: String(record.get("complaintCategory")),
      crmStatus: String(record.get("crmStatus")),
      submittedAt: String(record.get("createdAt")),
    })),
    latestIntake: latestIntake
      ? {
          id: Number(latestIntake.get("id")),
          phone: String(latestIntake.get("phone")),
          city: String(latestIntake.get("city")),
          state: String(latestIntake.get("state")),
          dateOfBirth: String(latestIntake.get("dateOfBirth")),
          diagnosisDate: latestIntake.get("diagnosisDate")
            ? String(latestIntake.get("diagnosisDate"))
            : "",
          serviceLine: String(latestIntake.get("serviceLine")),
          focusArea: String(latestIntake.get("focusArea")),
          complaintCategory: String(latestIntake.get("complaintCategory")),
          crmStatus: String(latestIntake.get("crmStatus")),
          submittedAt: String(latestIntake.get("createdAt")),
          preferredContactMethod: String(latestIntake.get("preferredContactMethod")),
          marketingSource: String(latestIntake.get("marketingSource")),
        }
      : null,
  };
}
