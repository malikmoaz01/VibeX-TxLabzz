import { z } from "zod";

const nameSchema = z.string().trim().min(1, "This field is required.").max(80, "Use 80 characters or fewer.");

const textFieldSchema = z
  .string()
  .trim()
  .max(200, "Use 200 characters or fewer.")
  .nullable();

export function normalizePhone(value: string) {
  return value.replace(/[\s()-.\/]/g, "");
}

export function normalizeCnic(value: string) {
  return value.replace(/\D/g, "");
}

export const registrationSchema = z
  .object({
    firstName: nameSchema,
    lastName: nameSchema,
    mobileNumber: z
      .string()
      .trim()
      .transform(normalizePhone)
      .pipe(
        z
          .string()
          .regex(/^\+?\d{10,15}$/, "Enter a valid mobile number with 10–15 digits."),
      ),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email("Enter a valid email address.")),
    cnic: z
      .string()
      .trim()
      .transform(normalizeCnic)
      .pipe(z.string().regex(/^\d{13}$/, "Enter a 13-digit CNIC/NIC without dashes.")),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(128, "Use 128 characters or fewer.")
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/\d/, "Include at least one number."),
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password.").max(128),
  rememberMe: z.boolean().optional().default(false),
});

export const registrationTermsSchema = z.object({
  acceptedTerms: z.literal(true, "Accept the Terms & Conditions to continue."),
});

export const passwordResetRequestSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
});

export const adminPasswordResetSchema = z.object({
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(128, "Use 128 characters or fewer.")
    .regex(/[a-z]/, "Include at least one lowercase letter.")
    .regex(/[A-Z]/, "Include at least one uppercase letter.")
    .regex(/\d/, "Include at least one number."),
});

const userAdminBaseSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  mobileNumber: z
    .string()
    .trim()
    .transform(normalizePhone)
    .pipe(z.string().regex(/^\+?\d{10,15}$/, "Enter a valid mobile number with 10–15 digits.")),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  cnic: z
    .string()
    .trim()
    .transform(normalizeCnic)
    .pipe(z.string().regex(/^\d{13}$/, "Enter a 13-digit CNIC/NIC.")),
  role: z.enum(["USER", "ADMIN"]),
  password: z.string().max(128, "Use 128 characters or fewer.").optional(),
  preferredStartDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date.").nullable(),
  preferredEndDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date.").nullable(),
  membershipTerm: textFieldSchema,
  accessRequested: textFieldSchema,
  standardHours: textFieldSchema,
  startTime: z
    .string()
    .trim()
    .refine((value) => !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value), "Use a valid time.")
    .nullable(),
  endTime: z
    .string()
    .trim()
    .refine((value) => !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value), "Use a valid time.")
    .nullable(),
});

function validatePreferredDateRange(
  value: { preferredStartDate?: string | null; preferredEndDate?: string | null },
  context: z.RefinementCtx,
) {
  if (value.preferredStartDate && value.preferredEndDate && value.preferredEndDate < value.preferredStartDate) {
    context.addIssue({
      code: "custom",
      path: ["preferredEndDate"],
      message: "End date must be on or after the start date.",
    });
  }
}

export const userAdminSchema = userAdminBaseSchema
  .partial({ password: true })
  .required({ password: true })
  .superRefine((value, context) => {
    if (!value.password) {
      context.addIssue({
        code: "custom",
        path: ["password"],
        message: "Enter a password.",
      });
    }
    validatePreferredDateRange(value, context);
  });

export const userAdminUpdateSchema = userAdminBaseSchema.partial().superRefine(validatePreferredDateRange);

export const serviceSchema = z.object({
  name: z.string().trim().min(1, "Service name is required.").max(100, "Use 100 characters or fewer."),
  imageUrl: z.string().trim().min(1, "Service image is required.").max(2_000).refine(isValidImageUrl, "Choose an uploaded image or enter a valid image URL."),
});

export const serviceUpdateSchema = serviceSchema.partial().refine((value) => Object.keys(value).length > 0, "Provide a service name or image.");

export function isValidImageUrl(url: string) {
  if (/^\/uploads\/[\.\w-]+$/.test(url)) return true;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,/.test(url)) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const serviceAssignmentSchema = z.union([
  z.object({ serviceIds: z.array(z.string().min(1)).max(100) }),
  z.object({ serviceId: z.string().min(1), enabled: z.boolean() }).transform(({ serviceId, enabled }) => ({
    serviceIds: enabled ? [serviceId] : [],
    toggle: { serviceId, enabled },
  })),
]);

export type FormState = {
  status?: "success" | "error";
  message?: string;
  errors?: Record<string, string[]>;
  values?: Record<string, string>;
} | null;

export function validationError(error: z.ZodError): FormState {
  return {
    status: "error",
    message: "Please check the highlighted fields.",
    errors: error.flatten().fieldErrors as Record<string, string[]>,
  };
}
