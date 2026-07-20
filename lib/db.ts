import { DataTypes, Model, Sequelize } from "sequelize";
import { hashPassword } from "@/lib/auth";

const databaseConfig = {
  host: process.env.MYSQL_HOST || "127.0.0.1",
  port: Number(process.env.MYSQL_PORT || "3306"),
  database: process.env.MYSQL_DATABASE || "sirisearch",
  username: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
};

function shouldManageDatabase() {
  const value = (process.env.MYSQL_MANAGE_DATABASE || "").trim().toLowerCase();

  if (["0", "false", "no", "off"].includes(value)) {
    return false;
  }

  return true;
}

function shouldAlterSchema() {
  const value = (process.env.MYSQL_SYNC_ALTER || "").trim().toLowerCase();
  return ["1", "true", "yes", "on"].includes(value);
}

declare global {
  var __syriSequelize: Sequelize | undefined;
  var __syriModelsInitialized: boolean | undefined;
  var __syriDatabaseEnsured: boolean | undefined;
  var __syriSchemaSynced: boolean | undefined;
  var __syriModelClasses: SyriModelRegistry | undefined;
}

class StaffUserModel extends Model {}
class ContactRequestModel extends Model {}
class IntakeSubmissionModel extends Model {}
class SubmissionNoteModel extends Model {}
class SubmissionActivityModel extends Model {}
class EmailDispatchModel extends Model {}
class PasswordResetTokenModel extends Model {}
class PatientUserModel extends Model {}

type SyriModelRegistry = {
  StaffUser: typeof StaffUserModel;
  ContactRequest: typeof ContactRequestModel;
  IntakeSubmission: typeof IntakeSubmissionModel;
  SubmissionNote: typeof SubmissionNoteModel;
  SubmissionActivity: typeof SubmissionActivityModel;
  EmailDispatch: typeof EmailDispatchModel;
  PasswordResetToken: typeof PasswordResetTokenModel;
  PatientUser: typeof PatientUserModel;
};

const modelClasses =
  global.__syriModelClasses ||
  (global.__syriModelClasses = {
    StaffUser: StaffUserModel,
    ContactRequest: ContactRequestModel,
    IntakeSubmission: IntakeSubmissionModel,
    SubmissionNote: SubmissionNoteModel,
    SubmissionActivity: SubmissionActivityModel,
    EmailDispatch: EmailDispatchModel,
    PasswordResetToken: PasswordResetTokenModel,
    PatientUser: PatientUserModel,
  });

export const StaffUser = modelClasses.StaffUser;
export const ContactRequest = modelClasses.ContactRequest;
export const IntakeSubmission = modelClasses.IntakeSubmission;
export const SubmissionNote = modelClasses.SubmissionNote;
export const SubmissionActivity = modelClasses.SubmissionActivity;
export const EmailDispatch = modelClasses.EmailDispatch;
export const PasswordResetToken = modelClasses.PasswordResetToken;
export const PatientUser = modelClasses.PatientUser;

function getDefaultAdminConfig() {
  return {
    fullName: process.env.CRM_DEFAULT_ADMIN_NAME || "SYRI Admin",
    email: (process.env.CRM_DEFAULT_ADMIN_EMAIL || "admin@syriresearch.com").trim().toLowerCase(),
    password: process.env.CRM_DEFAULT_ADMIN_PASSWORD || "ChangeMe@123",
  };
}

async function ensureDatabaseExists() {
  if (global.__syriDatabaseEnsured) {
    return;
  }

  if (!shouldManageDatabase()) {
    global.__syriDatabaseEnsured = true;
    return;
  }

  const bootstrapSequelize = new Sequelize("mysql", databaseConfig.username, databaseConfig.password, {
    host: databaseConfig.host,
    port: databaseConfig.port,
    dialect: "mysql",
    logging: false,
  });

  try {
    await bootstrapSequelize.query(
      `CREATE DATABASE IF NOT EXISTS \`${databaseConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    global.__syriDatabaseEnsured = true;
  } catch (error) {
    const code =
      typeof error === "object" &&
      error !== null &&
      "original" in error &&
      typeof (error as { original?: { code?: string } }).original?.code === "string"
        ? (error as { original?: { code?: string } }).original?.code
        : undefined;

    if (code === "ER_DBACCESS_DENIED_ERROR" || code === "ER_ACCESS_DENIED_ERROR") {
      console.warn(
        `Skipping automatic database creation for "${databaseConfig.database}" because the MySQL user does not have bootstrap privileges.`,
      );
      global.__syriDatabaseEnsured = true;
    } else {
      throw error;
    }
  } finally {
    await bootstrapSequelize.close();
  }
}

async function getSequelize() {
  if (global.__syriSequelize) {
    return global.__syriSequelize;
  }

  await ensureDatabaseExists();

  const sequelize = new Sequelize(databaseConfig.database, databaseConfig.username, databaseConfig.password, {
    host: databaseConfig.host,
    port: databaseConfig.port,
    dialect: "mysql",
    logging: false,
    define: {
      underscored: true,
    },
  });

  global.__syriSequelize = sequelize;
  return sequelize;
}

function initializeModels(sequelize: Sequelize) {
  if (global.__syriModelsInitialized) {
    return;
  }

  StaffUser.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      fullName: {
        type: DataTypes.STRING(160),
        allowNull: false,
        field: "full_name",
      },
      email: {
        type: DataTypes.STRING(190),
        allowNull: false,
        unique: true,
      },
      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: "password_hash",
      },
      role: {
        type: DataTypes.STRING(40),
        allowNull: false,
        defaultValue: "admin",
      },
      crmFeatures: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
        field: "crm_features",
      },
      intakeCategoryAccess: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: ["*"],
        field: "intake_category_access",
      },
      lastLoginAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "last_login_at",
      },
    },
    {
      sequelize,
      modelName: "StaffUser",
      tableName: "staff_users",
    },
  );

  ContactRequest.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      recordId: {
        type: DataTypes.STRING(40),
        allowNull: false,
        unique: true,
        field: "record_id",
      },
      crmStatus: {
        type: DataTypes.STRING(40),
        allowNull: false,
        defaultValue: "New",
        field: "crm_status",
      },
      source: {
        type: DataTypes.STRING(80),
        allowNull: false,
        defaultValue: "Website Contact Form",
      },
      fullName: {
        type: DataTypes.STRING(160),
        allowNull: false,
        field: "full_name",
      },
      email: {
        type: DataTypes.STRING(190),
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING(60),
        allowNull: false,
      },
      topic: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      preferredContactMethod: {
        type: DataTypes.STRING(40),
        allowNull: false,
        field: "preferred_contact_method",
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      assignedStaffUserId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "assigned_staff_user_id",
      },
      ownerStaffUserId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "owner_staff_user_id",
      },
      nextAction: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: "next_action",
      },
      dueDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "due_date",
      },
      priorityLevel: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: "Normal",
        field: "priority_level",
      },
      categoryTag: {
        type: DataTypes.STRING(120),
        allowNull: true,
        field: "category_tag",
      },
      closedReason: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: "closed_reason",
      },
      responseSummary: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: "response_summary",
      },
      respondedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "responded_at",
      },
    },
    {
      sequelize,
      modelName: "ContactRequest",
      tableName: "contact_requests",
    },
  );

  IntakeSubmission.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      recordId: {
        type: DataTypes.STRING(40),
        allowNull: false,
        unique: true,
        field: "record_id",
      },
      crmStatus: {
        type: DataTypes.STRING(40),
        allowNull: false,
        defaultValue: "New",
        field: "crm_status",
      },
      source: {
        type: DataTypes.STRING(80),
        allowNull: false,
        defaultValue: "Website Intake Form",
      },
      fullName: {
        type: DataTypes.STRING(160),
        allowNull: false,
        field: "full_name",
      },
      email: {
        type: DataTypes.STRING(190),
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING(60),
        allowNull: false,
      },
      city: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      state: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      dateOfBirth: {
        type: DataTypes.STRING(40),
        allowNull: false,
        field: "date_of_birth",
      },
      diagnosisDate: {
        type: DataTypes.STRING(40),
        allowNull: true,
        field: "diagnosis_date",
      },
      serviceLine: {
        type: DataTypes.STRING(140),
        allowNull: false,
        field: "service_line",
      },
      focusArea: {
        type: DataTypes.STRING(160),
        allowNull: false,
        field: "focus_area",
      },
      complaintCategory: {
        type: DataTypes.STRING(160),
        allowNull: false,
        field: "complaint_category",
      },
      symptoms: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      supportingDetails: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: "supporting_details",
      },
      preferredContactMethod: {
        type: DataTypes.STRING(40),
        allowNull: false,
        field: "preferred_contact_method",
      },
      marketingSource: {
        type: DataTypes.STRING(120),
        allowNull: false,
        field: "marketing_source",
      },
      fileNames: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
        field: "file_names",
      },
      consentToContact: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        field: "consent_to_contact",
      },
      acceptPrivacy: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        field: "accept_privacy",
      },
      assignedStaffUserId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "assigned_staff_user_id",
      },
      ownerStaffUserId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "owner_staff_user_id",
      },
      nextAction: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: "next_action",
      },
      dueDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "due_date",
      },
      priorityLevel: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: "Normal",
        field: "priority_level",
      },
      categoryTag: {
        type: DataTypes.STRING(120),
        allowNull: true,
        field: "category_tag",
      },
      closedReason: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: "closed_reason",
      },
    },
    {
      sequelize,
      modelName: "IntakeSubmission",
      tableName: "intake_submissions",
    },
  );

  PatientUser.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      fullName: {
        type: DataTypes.STRING(160),
        allowNull: false,
        field: "full_name",
      },
      email: {
        type: DataTypes.STRING(190),
        allowNull: false,
        unique: true,
      },
      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: "password_hash",
      },
      lastLoginAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "last_login_at",
      },
    },
    {
      sequelize,
      modelName: "PatientUser",
      tableName: "patient_users",
    },
  );

  SubmissionNote.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      submissionType: {
        type: DataTypes.STRING(40),
        allowNull: false,
        field: "submission_type",
      },
      submissionId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: "submission_id",
      },
      authorStaffUserId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: "author_staff_user_id",
      },
      body: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "SubmissionNote",
      tableName: "submission_notes",
    },
  );

  SubmissionActivity.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      submissionType: {
        type: DataTypes.STRING(40),
        allowNull: false,
        field: "submission_type",
      },
      submissionId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: "submission_id",
      },
      eventType: {
        type: DataTypes.STRING(40),
        allowNull: false,
        field: "event_type",
      },
      actorStaffUserId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "actor_staff_user_id",
      },
      body: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "SubmissionActivity",
      tableName: "submission_activities",
    },
  );

  EmailDispatch.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      submissionType: {
        type: DataTypes.STRING(40),
        allowNull: true,
        field: "submission_type",
      },
      submissionId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "submission_id",
      },
      mailType: {
        type: DataTypes.STRING(60),
        allowNull: false,
        field: "mail_type",
      },
      direction: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      recipient: {
        type: DataTypes.STRING(190),
        allowNull: false,
      },
      subject: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      body: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      actorStaffUserId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "actor_staff_user_id",
      },
      providerMessageId: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: "provider_message_id",
      },
      status: {
        type: DataTypes.STRING(30),
        allowNull: false,
      },
      errorMessage: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: "error_message",
      },
    },
    {
      sequelize,
      modelName: "EmailDispatch",
      tableName: "email_dispatches",
    },
  );

  PasswordResetToken.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "user_id",
      },
      email: {
        type: DataTypes.STRING(190),
        allowNull: false,
      },
      tokenHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        field: "token_hash",
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "expires_at",
      },
      usedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "used_at",
      },
    },
    {
      sequelize,
      modelName: "PasswordResetToken",
      tableName: "password_reset_tokens",
    },
  );

  global.__syriModelsInitialized = true;
}

async function ensureDefaultAdminUser() {
  const defaults = getDefaultAdminConfig();
  const existingAdmin = await StaffUser.findOne({ where: { email: defaults.email } });
  const passwordHash = await hashPassword(defaults.password);

  if (existingAdmin) {
    const currentHash = String(existingAdmin.get("passwordHash") || "");

    if (!currentHash.includes(":")) {
      await existingAdmin.update({
        fullName: defaults.fullName,
        passwordHash,
        role: "admin",
      });
    }

    return existingAdmin;
  }

  return StaffUser.create({
    fullName: defaults.fullName,
    email: defaults.email,
    passwordHash,
    role: "admin",
  });
}

async function ensurePatientUsersBackfilled() {
  const [contactRequests, intakeSubmissions] = await Promise.all([
    ContactRequest.findAll({ attributes: ["fullName", "email"] }),
    IntakeSubmission.findAll({ attributes: ["fullName", "email"] }),
  ]);

  const candidates = [
    ...contactRequests.map((record) => ({
      fullName: String(record.get("fullName")),
      email: String(record.get("email")).trim().toLowerCase(),
    })),
    ...intakeSubmissions.map((record) => ({
      fullName: String(record.get("fullName")),
      email: String(record.get("email")).trim().toLowerCase(),
    })),
  ].filter((item) => item.email);

  for (const candidate of candidates) {
    const existing = await PatientUser.findOne({ where: { email: candidate.email } });

    if (!existing) {
      await PatientUser.create({
        fullName: candidate.fullName,
        email: candidate.email,
        passwordHash: null,
      });
    }
  }
}

export async function syncDatabase() {
  if (global.__syriSchemaSynced) {
    return {
      sequelize: await getSequelize(),
      StaffUser,
      ContactRequest,
      IntakeSubmission,
      SubmissionNote,
      SubmissionActivity,
      EmailDispatch,
      PasswordResetToken,
      PatientUser,
    };
  }

  const sequelize = await getSequelize();
  initializeModels(sequelize);

  if (shouldAlterSchema()) {
    await sequelize.sync({ alter: true });
  } else {
    await sequelize.sync();
  }

  await ensureDefaultAdminUser();
  await ensurePatientUsersBackfilled();
  global.__syriSchemaSynced = true;

  return {
    sequelize,
    StaffUser,
    ContactRequest,
    IntakeSubmission,
    SubmissionNote,
    SubmissionActivity,
    EmailDispatch,
    PasswordResetToken,
    PatientUser,
  };
}
