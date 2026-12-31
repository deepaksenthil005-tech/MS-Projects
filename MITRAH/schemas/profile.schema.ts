import { z } from "zod";
import { dateOfBirthSchema } from "@/schemas/mentor.schema";

/**
 * Personal details form schema aligned with PUT /api/v1/Dashboard/me.
 * Fields mirror UpdateProfileRequestDto (backend) exactly.
 */
export const personalDetailsSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .min(2, "Full name must be at least 2 characters")
    .max(150, "Full name cannot exceed 150 characters"),

  phoneNumber: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .regex(
      /^\+?[0-9\s\-()]+$/,
      "Phone number can only contain digits, spaces, hyphens, parentheses, and an optional leading +",
    )
    .refine((v) => {
      const digits = v.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 16;
    }, "Phone number must contain between 7 and 16 digits"),

  isWhatsAppNumber: z.boolean(),

  dateOfBirth: dateOfBirthSchema,

  address: z
    .string()
    .trim()
    .min(1, "Address is required")
    .max(500, "Address cannot exceed 500 characters"),

  gender: z.string().min(1, "Gender is required"),

  qualification: z.string().min(1, "Qualification is required"),

  locationId: z.string().optional(),

  countryId: z.string().optional(),
  phoneCountryId: z.string().optional(),
  stateId: z.string().optional(),
  cityId: z.string().optional(),
});

export type PersonalDetailsFormData = z.infer<typeof personalDetailsSchema>;

export const securitySchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  });

export type SecurityFormData = z.infer<typeof securitySchema>;
