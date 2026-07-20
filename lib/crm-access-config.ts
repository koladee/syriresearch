import { focusAreas } from "@/lib/site-content";

export const allIntakeCategoriesToken = "*";

export const editableCrmFeatures = ["dashboard", "contacts", "intakes", "patients", "staff"] as const;
export const allCrmFeatures = [...editableCrmFeatures, "account"] as const;

export type EditableCrmFeature = (typeof editableCrmFeatures)[number];
export type CrmFeature = (typeof allCrmFeatures)[number];

export type CrmAccessProfile = {
  userId: number;
  role: string;
  isAdmin: boolean;
  crmFeatures: CrmFeature[];
  intakeCategoryAccess: string[];
  canAccessAllIntakeCategories: boolean;
};

export const crmFeatureOptions: Array<{
  value: EditableCrmFeature;
  label: string;
  description: string;
}> = [
  {
    value: "dashboard",
    label: "Dashboard",
    description: "CRM overview, summary cards, and recent activity.",
  },
  {
    value: "contacts",
    label: "Contacts",
    description: "Website inquiries, response drafting, and contact follow-up.",
  },
  {
    value: "intakes",
    label: "Intakes",
    description: "Patient intake queue, record details, and intake workflow.",
  },
  {
    value: "patients",
    label: "Patients",
    description: "Patient directory, enrollment, and internal intake submission.",
  },
  {
    value: "staff",
    label: "Staff",
    description: "CRM team directory and access management area.",
  },
];

const editableCrmFeatureSet = new Set<EditableCrmFeature>(editableCrmFeatures);
const allCrmFeatureSet = new Set<CrmFeature>(allCrmFeatures);
const intakeCategoryOptions = focusAreas.map((item) => item.title);
const intakeCategoryOptionSet = new Set(intakeCategoryOptions);

export function getIntakeCategoryOptions() {
  return intakeCategoryOptions;
}

export function normalizeCrmFeatures(role: string, raw: unknown): CrmFeature[] {
  if (role === "admin") {
    return [...allCrmFeatures];
  }

  const normalized = new Set<CrmFeature>(["account"]);
  const source = Array.isArray(raw) ? raw : [];

  for (const value of source) {
    if (typeof value !== "string") {
      continue;
    }

    const feature = value.trim() as CrmFeature;
    if (allCrmFeatureSet.has(feature)) {
      normalized.add(feature);
    }
  }

  if (normalized.size === 1) {
    normalized.add("dashboard");
    normalized.add("contacts");
    normalized.add("intakes");
    normalized.add("patients");
  }

  return [...allCrmFeatures].filter((feature) => normalized.has(feature));
}

export function normalizeEditableCrmFeatures(role: string, raw: unknown): EditableCrmFeature[] {
  return normalizeCrmFeatures(role, raw).filter((feature): feature is EditableCrmFeature =>
    editableCrmFeatureSet.has(feature as EditableCrmFeature),
  );
}

export function normalizeIntakeCategoryAccess(role: string, raw: unknown): string[] {
  if (role === "admin") {
    return [allIntakeCategoriesToken];
  }

  const source = Array.isArray(raw) ? raw : [];
  const values = new Set<string>();

  for (const entry of source) {
    if (typeof entry !== "string") {
      continue;
    }

    const value = entry.trim();

    if (!value) {
      continue;
    }

    if (value === allIntakeCategoriesToken) {
      return [allIntakeCategoriesToken];
    }

    if (intakeCategoryOptionSet.has(value)) {
      values.add(value);
    }
  }

  if (!values.size) {
    return [allIntakeCategoriesToken];
  }

  return intakeCategoryOptions.filter((option) => values.has(option));
}

export function createCrmAccessProfile(payload: {
  userId: number;
  role: string;
  crmFeatures?: unknown;
  intakeCategoryAccess?: unknown;
}): CrmAccessProfile {
  const role = payload.role || "staff";
  const isAdmin = role === "admin";
  const crmFeatures = normalizeCrmFeatures(role, payload.crmFeatures);
  const intakeCategoryAccess = normalizeIntakeCategoryAccess(role, payload.intakeCategoryAccess);

  return {
    userId: payload.userId,
    role,
    isAdmin,
    crmFeatures,
    intakeCategoryAccess,
    canAccessAllIntakeCategories: intakeCategoryAccess.includes(allIntakeCategoriesToken),
  };
}

export function hasCrmFeature(profile: CrmAccessProfile, feature: CrmFeature) {
  return profile.isAdmin || profile.crmFeatures.includes(feature);
}

export function canAccessIntakeCategory(profile: CrmAccessProfile, category: string | null | undefined) {
  if (!category) {
    return true;
  }

  if (profile.isAdmin || profile.canAccessAllIntakeCategories) {
    return true;
  }

  return profile.intakeCategoryAccess.includes(category);
}

export function getCrmLandingRoute(profile: CrmAccessProfile) {
  const routeMap: Record<EditableCrmFeature | "account", string> = {
    dashboard: "/crm",
    contacts: "/crm/contact-requests",
    intakes: "/crm/intake-submissions",
    patients: "/crm/patients",
    staff: "/crm/staff",
    account: "/crm/account",
  };

  for (const feature of allCrmFeatures) {
    if (hasCrmFeature(profile, feature)) {
      return routeMap[feature];
    }
  }

  return "/crm/account";
}
