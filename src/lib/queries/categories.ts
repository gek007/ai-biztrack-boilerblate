import { eq, and, or, isNull, asc, count } from "drizzle-orm";
import { db } from "@/lib/db";
import { category, transaction } from "@/lib/schema";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CategoryRecord {
  id: string;
  userId: string | null;
  name: string;
  type: string;
  icon: string | null;
  color: string | null;
  isDefault: boolean;
  sortOrder: number;
  createdAt: Date;
}

export interface CreateCategoryInput {
  name: string;
  type: "income" | "expense" | "both";
  icon?: string;
  color?: string;
  sortOrder?: number;
}

export interface UpdateCategoryInput {
  name?: string;
  type?: "income" | "expense" | "both";
  icon?: string | null;
  color?: string | null;
  sortOrder?: number;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

/**
 * Get all categories available to a user: system defaults (userId = null)
 * plus the user's own custom categories, ordered by sortOrder then name.
 */
export async function getCategories(
  userId: string
): Promise<CategoryRecord[]> {
  return db
    .select()
    .from(category)
    .where(
      or(isNull(category.userId), eq(category.userId, userId))
    )
    .orderBy(asc(category.sortOrder), asc(category.name));
}

/**
 * Get a single category by ID. Verifies the category is either a
 * system default or belongs to the requesting user.
 */
export async function getCategoryById(
  userId: string,
  id: string
): Promise<CategoryRecord | null> {
  const rows = await db
    .select()
    .from(category)
    .where(
      and(
        eq(category.id, id),
        or(isNull(category.userId), eq(category.userId, userId))
      )
    );

  return rows[0] ?? null;
}

/**
 * Create a custom category for the user.
 */
export async function createCategory(
  userId: string,
  data: CreateCategoryInput
): Promise<CategoryRecord> {
  const inserted = await db
    .insert(category)
    .values({
      userId,
      name: data.name,
      type: data.type,
      icon: data.icon,
      color: data.color,
      sortOrder: data.sortOrder,
      isDefault: false,
    })
    .returning();

  const created = inserted[0];
  if (!created) {
    throw new Error("Failed to create category");
  }
  return created;
}

/**
 * Update a user's own custom category. System defaults cannot be modified.
 */
export async function updateCategory(
  userId: string,
  id: string,
  data: UpdateCategoryInput
): Promise<CategoryRecord> {
  // Verify the category belongs to the user (not a default)
  const existing = await db
    .select()
    .from(category)
    .where(
      and(
        eq(category.id, id),
        eq(category.userId, userId),
        eq(category.isDefault, false)
      )
    );

  if (existing.length === 0) {
    throw new Error(
      "Category not found, is a system default, or access denied"
    );
  }

  // Build update object excluding undefined values
  const updateValues: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      updateValues[key] = value;
    }
  }

  const updated = await db
    .update(category)
    .set(updateValues)
    .where(and(eq(category.id, id), eq(category.userId, userId)))
    .returning();

  const result = updated[0];
  if (!result) {
    throw new Error("Failed to update category");
  }
  return result;
}

/**
 * Delete a user's own custom category. System defaults cannot be deleted.
 * Checks whether any transactions reference this category first.
 */
export async function deleteCategory(
  userId: string,
  id: string
): Promise<void> {
  // Verify the category belongs to the user (not a default)
  const existing = await db
    .select({ id: category.id })
    .from(category)
    .where(
      and(
        eq(category.id, id),
        eq(category.userId, userId),
        eq(category.isDefault, false)
      )
    );

  if (existing.length === 0) {
    throw new Error(
      "Category not found, is a system default, or access denied"
    );
  }

  // Check if any transactions reference this category
  const usageCount = await db
    .select({ value: count() })
    .from(transaction)
    .where(eq(transaction.categoryId, id));

  const usages = usageCount[0]?.value ?? 0;
  if (usages > 0) {
    throw new Error(
      `Cannot delete category: ${usages} transaction(s) still reference it. ` +
        "Reassign or delete those transactions first."
    );
  }

  await db
    .delete(category)
    .where(and(eq(category.id, id), eq(category.userId, userId)));
}
