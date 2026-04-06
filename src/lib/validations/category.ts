import { z } from "zod";

/**
 * Schema for creating a new category.
 */
export const createCategorySchema = z.object({
  name: z
    .string()
    .min(1, "Category name is required")
    .max(100, "Category name must be 100 characters or fewer"),
  type: z.enum(["income", "expense", "both"]),
  icon: z
    .string()
    .max(50, "Icon name must be 50 characters or fewer")
    .optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Color must be a valid hex color (e.g. #ff0000)")
    .optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

/**
 * Schema for updating an existing category.
 * All fields are optional -- only provided fields will be updated.
 */
export const updateCategorySchema = z.object({
  name: z
    .string()
    .min(1, "Category name is required")
    .max(100, "Category name must be 100 characters or fewer")
    .optional(),
  type: z.enum(["income", "expense", "both"]).optional(),
  icon: z
    .string()
    .max(50, "Icon name must be 50 characters or fewer")
    .optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Color must be a valid hex color (e.g. #ff0000)")
    .optional(),
});

export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
