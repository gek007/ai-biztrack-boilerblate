import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { category, transaction } from "@/lib/schema";
import { eq, and, count } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const updateCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.enum(["income", "expense", "both"]).optional(),
  icon: z.string().max(50).nullable().optional(),
  color: z.string().max(20).nullable().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Fetch a category that belongs to the current user (not a default). */
async function getOwnedCategory(id: string, userId: string) {
  const [row] = await db
    .select()
    .from(category)
    .where(and(eq(category.id, id), eq(category.userId, userId)))
    .limit(1);
  return row ?? null;
}

// ---------------------------------------------------------------------------
// PUT /api/categories/[id]
// ---------------------------------------------------------------------------

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const existing = await getOwnedCategory(id, session.user.id);
    if (!existing) {
      return Response.json(
        { error: "Category not found or cannot be edited" },
        { status: 404 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = updateCategorySchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(parsed.data)) {
      if (value !== undefined) {
        updates[key] = value;
      }
    }

    if (Object.keys(updates).length === 0) {
      return Response.json(
        { error: "No fields to update" },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(category)
      .set(updates)
      .where(eq(category.id, id))
      .returning();

    return Response.json(updated);
  } catch (error) {
    console.error("PUT /api/categories/[id] error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/categories/[id]
// ---------------------------------------------------------------------------

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const existing = await getOwnedCategory(id, session.user.id);
    if (!existing) {
      return Response.json(
        { error: "Category not found or cannot be deleted" },
        { status: 404 }
      );
    }

    // Check if any transactions reference this category
    const [result] = await db
      .select({ total: count() })
      .from(transaction)
      .where(eq(transaction.categoryId, id));

    if ((result?.total ?? 0) > 0) {
      return Response.json(
        {
          error: "Cannot delete category — it is referenced by transactions. Reassign them first.",
          transactionCount: result?.total ?? 0,
        },
        { status: 409 }
      );
    }

    await db.delete(category).where(eq(category.id, id));

    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/categories/[id] error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
