import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  transaction,
  transactionTag,
  category,
  attachment,
} from "@/lib/schema";
import { eq, and } from "drizzle-orm";
import { deleteFile } from "@/lib/storage";

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const updateTransactionSchema = z.object({
  type: z.enum(["income", "expense"]).optional(),
  amount: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format")
    .optional(),
  currency: z.string().min(1).max(10).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .optional(),
  description: z.string().max(500).optional(),
  categoryId: z.string().uuid().nullable().optional(),
  vendor: z.string().max(255).nullable().optional(),
  source: z.string().max(255).nullable().optional(),
  isTaxDeductible: z.boolean().optional(),
  taxRate: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/)
    .nullable()
    .optional(),
  taxAmount: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/)
    .nullable()
    .optional(),
  notes: z.string().max(2000).nullable().optional(),
  tags: z.array(z.string().min(1).max(50)).max(20).optional(),
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Fetch a transaction belonging to the user, or null. */
async function getOwnedTransaction(id: string, userId: string) {
  const [row] = await db
    .select()
    .from(transaction)
    .where(and(eq(transaction.id, id), eq(transaction.userId, userId)))
    .limit(1);
  return row ?? null;
}

// ---------------------------------------------------------------------------
// GET /api/transactions/[id]
// ---------------------------------------------------------------------------

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Fetch transaction with category join
    const [row] = await db
      .select({
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amount,
        currency: transaction.currency,
        date: transaction.date,
        description: transaction.description,
        categoryId: transaction.categoryId,
        categoryName: category.name,
        categoryIcon: category.icon,
        categoryColor: category.color,
        vendor: transaction.vendor,
        source: transaction.source,
        isTaxDeductible: transaction.isTaxDeductible,
        taxRate: transaction.taxRate,
        taxAmount: transaction.taxAmount,
        notes: transaction.notes,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
        userId: transaction.userId,
      })
      .from(transaction)
      .leftJoin(category, eq(transaction.categoryId, category.id))
      .where(
        and(eq(transaction.id, id), eq(transaction.userId, session.user.id))
      )
      .limit(1);

    if (!row) {
      return Response.json({ error: "Transaction not found" }, { status: 404 });
    }

    // Fetch tags and attachments in parallel
    const [tags, attachments] = await Promise.all([
      db
        .select({ tag: transactionTag.tag })
        .from(transactionTag)
        .where(eq(transactionTag.transactionId, id)),
      db
        .select()
        .from(attachment)
        .where(
          and(
            eq(attachment.transactionId, id),
            eq(attachment.userId, session.user.id)
          )
        ),
    ]);

    // Strip userId from response
    const { userId: _userId, ...txData } = row;

    return Response.json({
      ...txData,
      tags: tags.map((t) => t.tag),
      attachments,
    });
  } catch (error) {
    console.error("GET /api/transactions/[id] error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ---------------------------------------------------------------------------
// PUT /api/transactions/[id]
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
    const existing = await getOwnedTransaction(id, session.user.id);
    if (!existing) {
      return Response.json({ error: "Transaction not found" }, { status: 404 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = updateTransactionSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { tags, ...updateData } = parsed.data;

    // Build a plain update object, only including fields that were provided
    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updateData)) {
      if (value !== undefined) {
        updates[key] = value;
      }
    }

    // Update transaction if there are field changes
    if (Object.keys(updates).length > 0) {
      await db
        .update(transaction)
        .set(updates)
        .where(eq(transaction.id, id));
    }

    // Replace tags if provided
    if (tags !== undefined) {
      await db
        .delete(transactionTag)
        .where(eq(transactionTag.transactionId, id));

      if (tags.length > 0) {
        await db.insert(transactionTag).values(
          tags.map((tag) => ({
            transactionId: id,
            tag,
          }))
        );
      }
    }

    // Fetch updated transaction
    const [updated] = await db
      .select()
      .from(transaction)
      .where(eq(transaction.id, id))
      .limit(1);

    const updatedTags = await db
      .select({ tag: transactionTag.tag })
      .from(transactionTag)
      .where(eq(transactionTag.transactionId, id));

    return Response.json({
      ...updated,
      tags: updatedTags.map((t) => t.tag),
    });
  } catch (error) {
    console.error("PUT /api/transactions/[id] error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/transactions/[id]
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
    const existing = await getOwnedTransaction(id, session.user.id);
    if (!existing) {
      return Response.json({ error: "Transaction not found" }, { status: 404 });
    }

    // Delete associated attachment files from storage
    const attachments = await db
      .select()
      .from(attachment)
      .where(
        and(
          eq(attachment.transactionId, id),
          eq(attachment.userId, session.user.id)
        )
      );

    for (const att of attachments) {
      try {
        await deleteFile(att.url);
      } catch (err) {
        // Log but continue — the DB record will be cascade-deleted
        console.error(`Failed to delete attachment file ${att.url}:`, err);
      }
    }

    // Delete transaction (tags and attachment records cascade)
    await db.delete(transaction).where(eq(transaction.id, id));

    return Response.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/transactions/[id] error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
