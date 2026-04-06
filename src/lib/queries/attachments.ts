import { eq, and, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { attachment, transaction } from "@/lib/schema";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AttachmentRecord {
  id: string;
  userId: string;
  transactionId: string | null;
  filename: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  url: string;
  pathname: string;
  createdAt: Date;
}

export interface AttachmentFilters {
  transactionId?: string;
}

export interface CreateAttachmentInput {
  transactionId?: string;
  filename: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  url: string;
  pathname: string;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

/**
 * Get all attachments for a user, optionally filtered by transactionId.
 * Results are ordered by creation date (newest first).
 */
export async function getAttachments(
  userId: string,
  filters: AttachmentFilters = {}
): Promise<AttachmentRecord[]> {
  const conditions = [eq(attachment.userId, userId)];

  if (filters.transactionId) {
    conditions.push(eq(attachment.transactionId, filters.transactionId));
  }

  return db
    .select()
    .from(attachment)
    .where(and(...conditions))
    .orderBy(desc(attachment.createdAt));
}

/**
 * Get a single attachment by ID. Verifies ownership via userId.
 */
export async function getAttachmentById(
  userId: string,
  id: string
): Promise<AttachmentRecord | null> {
  const rows = await db
    .select()
    .from(attachment)
    .where(and(eq(attachment.id, id), eq(attachment.userId, userId)));

  return rows[0] ?? null;
}

/**
 * Create a new attachment record for the user.
 * If transactionId is provided, verifies the transaction belongs to the user.
 */
export async function createAttachment(
  userId: string,
  data: CreateAttachmentInput
): Promise<AttachmentRecord> {
  // Verify transaction ownership if linking to a transaction
  if (data.transactionId) {
    const txRows = await db
      .select({ id: transaction.id })
      .from(transaction)
      .where(
        and(
          eq(transaction.id, data.transactionId),
          eq(transaction.userId, userId)
        )
      );

    if (txRows.length === 0) {
      throw new Error("Transaction not found or access denied");
    }
  }

  const inserted = await db
    .insert(attachment)
    .values({
      userId,
      transactionId: data.transactionId ?? null,
      filename: data.filename,
      originalFilename: data.originalFilename,
      mimeType: data.mimeType,
      size: data.size,
      url: data.url,
      pathname: data.pathname,
    })
    .returning();

  const created = inserted[0];
  if (!created) {
    throw new Error("Failed to create attachment");
  }
  return created;
}

/**
 * Delete an attachment record. Returns the deleted record so the caller
 * can handle file deletion from storage.
 * Verifies ownership before deleting.
 */
export async function deleteAttachment(
  userId: string,
  id: string
): Promise<AttachmentRecord> {
  const existing = await db
    .select()
    .from(attachment)
    .where(and(eq(attachment.id, id), eq(attachment.userId, userId)));

  if (existing.length === 0) {
    throw new Error("Attachment not found or access denied");
  }

  await db
    .delete(attachment)
    .where(and(eq(attachment.id, id), eq(attachment.userId, userId)));

  return existing[0]!;
}

/**
 * Link an orphan attachment to a transaction.
 * Verifies both the attachment and the transaction belong to the user.
 */
export async function linkAttachment(
  userId: string,
  attachmentId: string,
  transactionId: string
): Promise<AttachmentRecord> {
  // Verify attachment ownership
  const existingAttachment = await db
    .select()
    .from(attachment)
    .where(
      and(eq(attachment.id, attachmentId), eq(attachment.userId, userId))
    );

  if (existingAttachment.length === 0) {
    throw new Error("Attachment not found or access denied");
  }

  // Verify transaction ownership
  const existingTransaction = await db
    .select({ id: transaction.id })
    .from(transaction)
    .where(
      and(
        eq(transaction.id, transactionId),
        eq(transaction.userId, userId)
      )
    );

  if (existingTransaction.length === 0) {
    throw new Error("Transaction not found or access denied");
  }

  const updated = await db
    .update(attachment)
    .set({ transactionId })
    .where(
      and(eq(attachment.id, attachmentId), eq(attachment.userId, userId))
    )
    .returning();

  const result = updated[0];
  if (!result) {
    throw new Error("Failed to link attachment");
  }
  return result;
}
