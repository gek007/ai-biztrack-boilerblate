import { z } from "zod";

/**
 * Schema for creating a new transaction.
 * Validates all required and optional fields for income/expense entries.
 */
export const createTransactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z
    .number()
    .positive("Amount must be a positive number")
    .max(9999999999.99, "Amount exceeds maximum allowed value"),
  currency: z
    .string()
    .length(3, "Currency must be a 3-letter ISO code")
    .toUpperCase()
    .default("USD"),
  date: z.string().date("Invalid date format, expected YYYY-MM-DD"),
  description: z
    .string()
    .max(500, "Description must be 500 characters or fewer")
    .optional(),
  categoryId: z.uuid("Invalid category ID").optional(),
  vendor: z
    .string()
    .max(255, "Vendor name must be 255 characters or fewer")
    .optional(),
  source: z
    .string()
    .max(255, "Source must be 255 characters or fewer")
    .optional(),
  isTaxDeductible: z.boolean().default(false),
  taxRate: z
    .number()
    .min(0, "Tax rate cannot be negative")
    .max(100, "Tax rate cannot exceed 100%")
    .optional(),
  taxAmount: z
    .number()
    .min(0, "Tax amount cannot be negative")
    .optional(),
  notes: z
    .string()
    .max(2000, "Notes must be 2000 characters or fewer")
    .optional(),
  tags: z
    .array(z.string().min(1).max(50))
    .max(20, "Maximum 20 tags allowed")
    .optional(),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;

/**
 * Schema for updating an existing transaction.
 * All fields are optional except the transaction ID.
 */
export const updateTransactionSchema = z.object({
  id: z.uuid("Invalid transaction ID"),
  type: z.enum(["income", "expense"]).optional(),
  amount: z
    .number()
    .positive("Amount must be a positive number")
    .max(9999999999.99, "Amount exceeds maximum allowed value")
    .optional(),
  currency: z
    .string()
    .length(3, "Currency must be a 3-letter ISO code")
    .toUpperCase()
    .optional(),
  date: z.string().date("Invalid date format, expected YYYY-MM-DD").optional(),
  description: z
    .string()
    .max(500, "Description must be 500 characters or fewer")
    .optional(),
  categoryId: z.uuid("Invalid category ID").nullable().optional(),
  vendor: z
    .string()
    .max(255, "Vendor name must be 255 characters or fewer")
    .optional(),
  source: z
    .string()
    .max(255, "Source must be 255 characters or fewer")
    .optional(),
  isTaxDeductible: z.boolean().optional(),
  taxRate: z
    .number()
    .min(0, "Tax rate cannot be negative")
    .max(100, "Tax rate cannot exceed 100%")
    .nullable()
    .optional(),
  taxAmount: z
    .number()
    .min(0, "Tax amount cannot be negative")
    .nullable()
    .optional(),
  notes: z
    .string()
    .max(2000, "Notes must be 2000 characters or fewer")
    .nullable()
    .optional(),
  tags: z
    .array(z.string().min(1).max(50))
    .max(20, "Maximum 20 tags allowed")
    .optional(),
});

export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;

/**
 * Schema for filtering and paginating transaction queries.
 */
export const transactionFilterSchema = z.object({
  type: z.enum(["income", "expense"]).optional(),
  categoryId: z.uuid("Invalid category ID").optional(),
  dateFrom: z
    .string()
    .date("Invalid date format, expected YYYY-MM-DD")
    .optional(),
  dateTo: z
    .string()
    .date("Invalid date format, expected YYYY-MM-DD")
    .optional(),
  search: z.string().max(200).optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  sort: z
    .enum(["date", "amount", "description", "createdAt"])
    .default("date"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export type TransactionFilterInput = z.infer<typeof transactionFilterSchema>;
