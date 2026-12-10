import { z } from "zod";

const PHONE_LENGTHS: Record<string, number> = {
  PK: 10, IN: 10, BD: 10, AF: 9, AL: 9, DZ: 9, AR: 10, AU: 9, AT: 10, BH: 8, BE: 9, BR: 11, CA: 10, CN: 11, EG: 10, FR: 9, DE: 10, GH: 9, ID: 10, IR: 10, IQ: 10, IE: 9, IT: 10, JP: 10, JO: 9, KZ: 10, KE: 9, KW: 8, MY: 9, MV: 7, MX: 10, MA: 9, NL: 9, NZ: 9, NG: 10, NO: 8, OM: 8, PS: 9, PH: 10, PL: 9, PT: 9, QA: 8, RO: 9, RU: 10, SA: 9, SG: 8, ZA: 9, KR: 10, ES: 9, LK: 9, SE: 9, CH: 9, TH: 9, TR: 10, UA: 9, AE: 9, GB: 10, US: 10, UZ: 9, VN: 9,
};

const DIAL_CODES: Record<string, string> = {
  PK: "92", IN: "91", BD: "880", AF: "93", AL: "355", DZ: "213", AR: "54", AU: "61", AT: "43", BH: "973", BE: "32", BR: "55", CA: "1", CN: "86", EG: "20", FR: "33", DE: "49", GH: "233", ID: "62", IR: "98", IQ: "964", IE: "353", IT: "39", JP: "81", JO: "962", KZ: "7", KE: "254", KW: "965", MY: "60", MV: "960", MX: "52", MA: "212", NL: "31", NZ: "64", NG: "234", NO: "47", OM: "968", PS: "970", PH: "63", PL: "48", PT: "351", QA: "974", RO: "40", RU: "7", SA: "966", SG: "65", ZA: "27", KR: "82", ES: "34", LK: "94", SE: "46", CH: "41", TH: "66", TR: "90", UA: "380", AE: "971", GB: "44", US: "1", UZ: "998", VN: "84",
};

export type RegistrationDraft = {
  firstName: string;
  lastName: string;
  mobileCountry: string;
  mobileNumber: string;
  cnic: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

const personalSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name.").max(80, "Use 80 characters or fewer."),
  lastName: z.string().trim().min(1, "Enter your last name.").max(80, "Use 80 characters or fewer."),
  mobileCountry: z.string().regex(/^[A-Z]{2}$/, "Choose a country."),
  mobileNumber: z.string().trim().min(1, "Enter your mobile number."),
});

const identitySchema = z.object({
  cnic: z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .pipe(z.string().regex(/^\d{13}$/, "Enter all 13 digits of your CNIC.")),
});

export const credentialsSchema = z
  .object({
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(128, "Use 128 characters or fewer.")
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/\d/, "Include at least one number."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export function validatePersonal(draft: RegistrationDraft) {
  const result = personalSchema.safeParse(draft);
  if (!result.success) return errors(result.error);
  const digits = draft.mobileNumber.replace(/\D/g, "");
  const expectedLength = PHONE_LENGTHS[draft.mobileCountry];
  if (!expectedLength || digits.length !== expectedLength) {
    return { mobileNumber: "Enter a valid mobile number for the selected country." };
  }
  return {};
}

export function validateIdentity(draft: RegistrationDraft, front: File | null, back: File | null) {
  const result = identitySchema.safeParse({ cnic: draft.cnic });
  const next: Record<string, string> = result.success ? {} : errors(result.error);
  if (!front) next.cnicFrontImage = "Add an image of the front of your CNIC.";
  if (!back) next.cnicBackImage = "Add an image of the back of your CNIC.";
  return next;
}

export function validateCredentials(draft: RegistrationDraft) {
  const result = credentialsSchema.safeParse(draft);
  return result.success ? {} : errors(result.error);
}

export function validateTerms(draft: RegistrationDraft) {
  return draft.acceptedTerms ? {} : { acceptedTerms: "Accept the Terms & Conditions to join VibeX." };
}

export function validateDraft(draft: RegistrationDraft, front: File | null, back: File | null) {
  const result: Record<string, string> = {};
  Object.assign(result, validatePersonal(draft), validateIdentity(draft, front, back), validateCredentials(draft), validateTerms(draft));
  return result;
}

export function internationalNumber(country: string, number: string) {
  let national = number.replace(/\D/g, "");
  if (country === "PK" && national.length === 11 && national.startsWith("0")) return "+92" + national.slice(1);
  if (national.startsWith(DIAL_CODES[country] ?? "") && national.length > (DIAL_CODES[country]?.length ?? 0) + 7) return "+" + national;
  if (country !== "PK" && national.startsWith("0") && national.length === (PHONE_LENGTHS[country] ?? 0) + 1) {
    national = national.slice(1);
  }
  return "+" + (DIAL_CODES[country] ?? "") + national;
}

export function formatCnicInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 13);
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return digits.slice(0, 5) + "-" + digits.slice(5);
  return digits.slice(0, 5) + "-" + digits.slice(5, 12) + "-" + digits.slice(12);
}

export function formatCnic(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.length === 13 ? digits.slice(0, 5) + "-" + digits.slice(5, 12) + "-" + digits.slice(12) : formatCnicInput(value);
}

function errors(error: z.ZodError): Record<string, string> {
  return Object.fromEntries(
    Object.entries(error.flatten().fieldErrors).map(([field, messages]) => [
      field,
      (messages as string[] | undefined)?.[0] ?? "Check this field.",
    ]),
  );
}

export function validatePersonalOnly(draft: RegistrationDraft) {
  return validatePersonal(draft);
}

export function validateIdentityOnly(
  draft: RegistrationDraft,
  front: File | null,
  back: File | null,
) {
  return validateIdentity(draft, front, back);
}

export function validateCredentialsOnly(draft: RegistrationDraft) {
  return validateCredentials(draft);
}

export const TERMS = [
  { title: "1. Membership and workspace access", body: "VibeX provides member access to the workspace facilities, services and account tools made available under the selected membership. Access is personal to the registered member and begins upon account approval where approval is required by VibeX." },
  { title: "2. Accurate information", body: "You agree that your name, mobile number, email address, CNIC number and identity documents are true, current and belong to you. You must promptly update account information if it changes. Providing false, altered or another person's information may result in suspension or termination." },
  { title: "3. Identity verification", body: "Your CNIC images are used to verify the identity associated with this membership and to help protect the workspace and its community. You consent to VibeX storing these images in private document storage while your membership remains active and as needed for applicable record retention." },
  { title: "4. Account security", body: "You are responsible for protecting your password and for activity performed through your account. Do not share account credentials. Notify VibeX promptly if you believe your account or identity documents have been compromised. VibeX may end active sessions after a password change." },
  { title: "5. Workspace conduct", body: "Members must treat workspace staff, facilities and other members with respect, follow posted safety and operational instructions, and use services only for their intended purposes. VibeX may suspend access when necessary to protect members, staff, property or service continuity." },
  { title: "6. Service availability and changes", body: "Individual service availability, booking rules, operating hours and fees follow the terms shown for the selected membership or service. VibeX may make reasonable operational changes, including scheduled maintenance. Any plan-specific terms presented during enrollment form part of this agreement." },
  { title: "7. Privacy and document handling", body: "Personal information is used to establish membership, operate your workspace access, communicate about your account and fulfill applicable legal obligations. Access is limited to authorized administrators. CNIC images are stored privately and are not included in ordinary member profile responses." },
  { title: "8. Password reset assistance", body: "Password reset requests are reviewed by an authorized VibeX administrator through the account recovery process. For your protection, VibeX may need to confirm your identity before changing access credentials. Never send your current password in a support request." },
  { title: "9. Suspension and termination", body: "VibeX may suspend or terminate access for material breaches of these terms, misuse of services, fraud or legal requirements. Membership cancellation and refund eligibility follow the membership terms selected at enrollment and applicable requirements." },
  { title: "10. Responsibility and governing terms", body: "Members are responsible for their belongings and for using the workspace with reasonable care. These terms are governed by the laws applicable to VibeX's operating location. If any provision is unenforceable, the remaining provisions continue to apply." },
];
