export const contactTopics = [
  "General inquiry",
  "Scheduling inquiry",
  "Clinical trial participation",
  "Research partnership",
  "Patient support",
  "Other",
] as const;

export const contactPreferredMethods = ["Phone", "Email"] as const;

export type ContactRequestPayload = {
  fullName: string;
  email: string;
  phone: string;
  topic: string;
  preferredContactMethod: string;
  message: string;
  consentToContact: boolean;
};

export type ContactRequestFieldErrors = Partial<
  Record<keyof ContactRequestPayload, string>
>;

export type ContactRequestSubmissionResult = {
  recordId: string;
  crmStatus: "New";
  submittedAt: string;
  nextSteps: string[];
};

export function createEmptyContactRequestPayload(): ContactRequestPayload {
  return {
    fullName: "",
    email: "",
    phone: "",
    topic: "",
    preferredContactMethod: "",
    message: "",
    consentToContact: false,
  };
}

export function validateContactRequestPayload(
  payload: ContactRequestPayload,
): ContactRequestFieldErrors {
  const errors: ContactRequestFieldErrors = {};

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

  if (!payload.topic.trim()) {
    errors.topic = "Select an inquiry topic.";
  }

  if (!payload.preferredContactMethod.trim()) {
    errors.preferredContactMethod = "Select a preferred contact method.";
  }

  if (!payload.message.trim()) {
    errors.message = "Please describe your request.";
  } else if (payload.message.trim().length < 20) {
    errors.message = "Please provide a little more detail.";
  }

  if (!payload.consentToContact) {
    errors.consentToContact = "Consent to contact is required.";
  }

  return errors;
}

export function hasContactRequestErrors(errors: ContactRequestFieldErrors) {
  return Object.keys(errors).length > 0;
}
