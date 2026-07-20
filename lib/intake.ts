export const complaintCategories = [
  "Respiratory symptoms",
  "Neurological symptoms",
  "Dermatology concerns",
  "Metabolic or endocrine concerns",
  "General research participation inquiry",
  "Other",
] as const;

export const preferredContactMethods = ["Phone", "Email", "SMS"] as const;

export const marketingSources = [
  "Google Ads",
  "Facebook Ads",
  "Instagram Ads",
  "Direct Website Visit",
  "Referral",
  "Other",
] as const;

export const intakeServiceLines = [
  "Clinical Trial Coordination",
  "Research Site Management",
  "Patient Complaint Handling",
  "General Medical Inquiry",
  "Other",
] as const;

export type IntakePayload = {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  dateOfBirth: string;
  diagnosisDate: string;
  serviceLine: string;
  serviceLineOther: string;
  focusArea: string;
  focusAreaOther: string;
  complaintCategory: string;
  complaintCategoryOther: string;
  symptoms: string;
  supportingDetails: string;
  preferredContactMethod: string;
  marketingSource: string;
  fileNames: string[];
  consentToContact: boolean;
  acceptPrivacy: boolean;
};

export type IntakeFieldErrors = Partial<Record<keyof IntakePayload, string>>;

export type IntakeSubmissionResult = {
  recordId: string;
  crmStatus: "New";
  portalStatus: "Submitted";
  submittedAt: string;
  nextSteps: string[];
  recordUrl?: string;
  portalAccess?: {
    email: string;
    loginUrl: string;
    setupUrl: string | null;
    requiresPasswordSetup: boolean;
  } | null;
};

export function createEmptyIntakePayload(): IntakePayload {
  return {
    fullName: "",
    email: "",
    phone: "",
    city: "",
    state: "",
    dateOfBirth: "",
    diagnosisDate: "",
    serviceLine: "",
    serviceLineOther: "",
    focusArea: "",
    focusAreaOther: "",
    complaintCategory: "",
    complaintCategoryOther: "",
    symptoms: "",
    supportingDetails: "",
    preferredContactMethod: "",
    marketingSource: "",
    fileNames: [],
    consentToContact: false,
    acceptPrivacy: false,
  };
}

function normalizeIntakeChoice(primary: string, fallback: string) {
  if (primary.trim() === "Other") {
    return fallback.trim();
  }

  return primary.trim();
}

export function normalizeIntakePayload(payload: IntakePayload) {
  return {
    ...payload,
    serviceLine: normalizeIntakeChoice(payload.serviceLine, payload.serviceLineOther),
    focusArea: normalizeIntakeChoice(payload.focusArea, payload.focusAreaOther),
    complaintCategory: normalizeIntakeChoice(
      payload.complaintCategory,
      payload.complaintCategoryOther,
    ),
  };
}

export function validateIntakePayload(payload: IntakePayload): IntakeFieldErrors {
  const errors: IntakeFieldErrors = {};
  const normalized = normalizeIntakePayload(payload);

  if (!payload.fullName.trim()) {
    errors.fullName = "Full name is required.";
  }

  if (!payload.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!payload.phone.trim()) {
    errors.phone = "Phone number is required.";
  }

  if (!payload.city.trim()) {
    errors.city = "City is required.";
  }

  if (!payload.state.trim()) {
    errors.state = "State is required.";
  }

  if (!payload.serviceLine.trim()) {
    errors.serviceLine = "Choose a service line.";
  } else if (payload.serviceLine === "Other" && !payload.serviceLineOther.trim()) {
    errors.serviceLineOther = "Specify the case type.";
  }

  if (!payload.focusArea.trim()) {
    errors.focusArea = "Choose a focus area.";
  } else if (payload.focusArea === "Other" && !payload.focusAreaOther.trim()) {
    errors.focusAreaOther = "Specify the focus area.";
  }

  if (!payload.complaintCategory.trim()) {
    errors.complaintCategory = "Choose a complaint category.";
  } else if (
    payload.complaintCategory === "Other" &&
    !payload.complaintCategoryOther.trim()
  ) {
    errors.complaintCategoryOther = "Specify the complaint category.";
  }

  if (!payload.symptoms.trim()) {
    errors.symptoms = "Describe the primary symptoms or concern.";
  } else if (payload.symptoms.trim().length < 20) {
    errors.symptoms = "Please provide a little more detail.";
  }

  if (!payload.preferredContactMethod.trim()) {
    errors.preferredContactMethod = "Select a preferred contact method.";
  }

  if (!payload.marketingSource.trim()) {
    errors.marketingSource = "Select how the patient found SYRI Research.";
  }

  if (!normalized.serviceLine) {
    errors.serviceLine = "Choose a service line.";
  }

  if (!normalized.focusArea) {
    errors.focusArea = "Choose a focus area.";
  }

  if (!normalized.complaintCategory) {
    errors.complaintCategory = "Choose a complaint category.";
  }

  if (!payload.consentToContact) {
    errors.consentToContact = "Consent to contact is required.";
  }

  if (!payload.acceptPrivacy) {
    errors.acceptPrivacy = "Privacy acceptance is required.";
  }

  return errors;
}

export function hasIntakeErrors(errors: IntakeFieldErrors) {
  return Object.keys(errors).length > 0;
}
