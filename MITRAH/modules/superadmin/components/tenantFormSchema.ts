import { z } from "zod";

export const tenantFormSchema = z.object({
  tenantName: z
    .string()
    .min(1, "Tenant name is required")
    .min(2, "Tenant name must be at least 2 characters")
    .max(150, "Tenant name must be at most 150 characters"),
  primaryContactFirstName: z
    .string()
    .min(1, "First name is required")
    .min(2, "First name must be at least 2 characters"),
  primaryContactLastName: z
    .string()
    .min(1, "Last name is required")
    .min(2, "Last name must be at least 2 characters"),
  primaryContactMobileNumber: z
    .string()
    .min(1, "Mobile number is required")
    .regex(
      /^\+?[0-9\s\-()]+$/,
      "Mobile number can only contain digits, spaces, hyphens, parentheses, and an optional leading +",
    )
    .refine((v) => {
      const digits = v.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 16;
    }, "Mobile number must contain between 7 and 16 digits"),
  primaryContactMobileCountryId: z.string().optional(),
  primaryContactEmailId: z
    .string()
    .min(1, "Email is required")
    .refine((v) => z.string().email().safeParse(v).success, {
      message: "Please enter a valid email address",
    }),
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State is required"),
  city: z.string().min(1, "City is required"),
  address: z
    .string()
    .min(1, "Address is required")
    .max(500, "Address must be at most 500 characters"),
  password: z.string().refine((v) => v === "" || v.length >= 6, {
    message: "Password must be at least 6 characters",
  }),
  availableOnWhatsApp: z.boolean(),
  isActive: z.boolean(),
});

/**
 * Edit-mode schema: same as create, but the fields that may legitimately be
 * empty on an existing administrator (last name, email, address) are allowed
 * to be blank so editing never fails validation on pre-existing data.
 */
export const tenantEditSchema = z.object({
  tenantName: tenantFormSchema.shape.tenantName,
  primaryContactFirstName: tenantFormSchema.shape.primaryContactFirstName,
  primaryContactLastName: z.string(),
  primaryContactMobileNumber: tenantFormSchema.shape.primaryContactMobileNumber,
  primaryContactMobileCountryId: z.string().optional(),
  primaryContactEmailId: z.string(),
  country: tenantFormSchema.shape.country,
  state: tenantFormSchema.shape.state,
  city: tenantFormSchema.shape.city,
  address: z.string().max(500, "Address must be at most 500 characters"),
  password: tenantFormSchema.shape.password,
  availableOnWhatsApp: tenantFormSchema.shape.availableOnWhatsApp,
  isActive: tenantFormSchema.shape.isActive,
});

export type TenantFormValues = z.infer<typeof tenantFormSchema>;

export { tenantFormSchema as default };
