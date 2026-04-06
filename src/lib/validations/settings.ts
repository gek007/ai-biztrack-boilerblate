import { z } from "zod";

/**
 * Supported business types for the business profile.
 */
export const BUSINESS_TYPES = [
  "sole_proprietor",
  "llc",
  "s_corp",
  "c_corp",
  "partnership",
  "nonprofit",
  "other",
] as const;

/**
 * Schema for updating the business profile / settings.
 */
export const businessProfileSchema = z.object({
  businessName: z
    .string()
    .min(1, "Business name is required")
    .max(255, "Business name must be 255 characters or fewer"),
  businessType: z.enum(BUSINESS_TYPES),
  taxId: z
    .string()
    .max(50, "Tax ID must be 50 characters or fewer")
    .optional(),
  fiscalYearStartMonth: z
    .number()
    .int()
    .min(1, "Month must be between 1 and 12")
    .max(12, "Month must be between 1 and 12"),
  currency: z
    .string()
    .length(3, "Currency must be a 3-letter ISO code")
    .toUpperCase(),
});

export type BusinessProfileInput = z.infer<typeof businessProfileSchema>;
