import {
  eq,
  and,
  or,
  ilike,
  gte,
  lte,
  desc,
  asc,
  sql,
  count,
  sum,
} from "drizzle-orm";
import { db } from "@/lib/db";
import {
  transaction,
  transactionTag,
  category,
  attachment,
} from "@/lib/schema";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TransactionFilters {
  type?: "income" | "expense";
  categoryId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort?: "date" | "amount";
  order?: "asc" | "desc";
}

export interface TransactionListResult {
  data: TransactionWithCategory[];
  total: number;
  page: number;
  limit: number;
}

export interface TransactionWithCategory {
  id: string;
  userId: string;
  type: string;
  amount: string;
  currency: string;
  date: string;
  description: string | null;
  categoryId: string | null;
  vendor: string | null;
  source: string | null;
  isTaxDeductible: boolean;
  taxRate: string | null;
  taxAmount: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  categoryName: string | null;
}

export interface TransactionDetail {
  id: string;
  userId: string;
  type: string;
  amount: string;
  currency: string;
  date: string;
  description: string | null;
  categoryId: string | null;
  vendor: string | null;
  source: string | null;
  isTaxDeductible: boolean;
  taxRate: string | null;
  taxAmount: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  categoryName: string | null;
  tags: string[];
  attachments: AttachmentRecord[];
}

interface AttachmentRecord {
  id: string;
  filename: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  url: string;
}

export interface CreateTransactionInput {
  type: "income" | "expense";
  amount: string;
  currency?: string;
  date: string;
  description?: string;
  categoryId?: string;
  vendor?: string;
  source?: string;
  isTaxDeductible?: boolean;
  taxRate?: string;
  taxAmount?: string;
  notes?: string;
  tags?: string[];
}

export interface UpdateTransactionInput {
  type?: "income" | "expense";
  amount?: string;
  currency?: string;
  date?: string;
  description?: string;
  categoryId?: string | null;
  vendor?: string | null;
  source?: string | null;
  isTaxDeductible?: boolean;
  taxRate?: string | null;
  taxAmount?: string | null;
  notes?: string | null;
  tags?: string[];
}

export interface MonthlyAggregate {
  month: string;
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  transactionCount: number;
}

export interface TransactionSummary {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  transactionCount: number;
  monthlyBreakdown: MonthlyAggregate[];
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

/**
 * Get a paginated, filtered list of transactions for a user.
 * Joins with the category table to include the category name.
 */
export async function getTransactions(
  userId: string,
  filters: TransactionFilters = {}
): Promise<TransactionListResult> {
  const {
    type,
    categoryId,
    dateFrom,
    dateTo,
    search,
    page = 1,
    limit = 20,
    sort = "date",
    order = "desc",
  } = filters;

  // Build WHERE conditions — always scoped to the user
  const conditions = [eq(transaction.userId, userId)];

  if (type) {
    conditions.push(eq(transaction.type, type));
  }
  if (categoryId) {
    conditions.push(eq(transaction.categoryId, categoryId));
  }
  if (dateFrom) {
    conditions.push(gte(transaction.date, dateFrom));
  }
  if (dateTo) {
    conditions.push(lte(transaction.date, dateTo));
  }
  if (search) {
    conditions.push(
      or(
        ilike(transaction.description, `%${search}%`),
        ilike(transaction.vendor, `%${search}%`),
        ilike(transaction.source, `%${search}%`)
      )!
    );
  }

  const whereClause = and(...conditions)!;

  // Determine sort column and direction
  const sortColumn =
    sort === "amount" ? transaction.amount : transaction.date;
  const orderFn = order === "asc" ? asc : desc;

  const offset = (page - 1) * limit;

  // Run data query and count query in parallel
  const [rows, countResult] = await Promise.all([
    db
      .select({
        id: transaction.id,
        userId: transaction.userId,
        type: transaction.type,
        amount: transaction.amount,
        currency: transaction.currency,
        date: transaction.date,
        description: transaction.description,
        categoryId: transaction.categoryId,
        vendor: transaction.vendor,
        source: transaction.source,
        isTaxDeductible: transaction.isTaxDeductible,
        taxRate: transaction.taxRate,
        taxAmount: transaction.taxAmount,
        notes: transaction.notes,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
        categoryName: category.name,
      })
      .from(transaction)
      .leftJoin(category, eq(transaction.categoryId, category.id))
      .where(whereClause)
      .orderBy(orderFn(sortColumn))
      .limit(limit)
      .offset(offset),
    db
      .select({ value: count() })
      .from(transaction)
      .where(whereClause),
  ]);

  const total = countResult[0]?.value ?? 0;

  return { data: rows, total, page, limit };
}

/**
 * Get a single transaction by ID with its category, tags, and attachments.
 * Verifies ownership via userId.
 */
export async function getTransactionById(
  userId: string,
  id: string
): Promise<TransactionDetail | null> {
  const rows = await db
    .select({
      id: transaction.id,
      userId: transaction.userId,
      type: transaction.type,
      amount: transaction.amount,
      currency: transaction.currency,
      date: transaction.date,
      description: transaction.description,
      categoryId: transaction.categoryId,
      vendor: transaction.vendor,
      source: transaction.source,
      isTaxDeductible: transaction.isTaxDeductible,
      taxRate: transaction.taxRate,
      taxAmount: transaction.taxAmount,
      notes: transaction.notes,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
      categoryName: category.name,
    })
    .from(transaction)
    .leftJoin(category, eq(transaction.categoryId, category.id))
    .where(and(eq(transaction.id, id), eq(transaction.userId, userId)));

  const row = rows[0];
  if (!row) return null;

  // Fetch tags and attachments in parallel
  const [tagRows, attachmentRows] = await Promise.all([
    db
      .select({ tag: transactionTag.tag })
      .from(transactionTag)
      .where(eq(transactionTag.transactionId, id)),
    db
      .select({
        id: attachment.id,
        filename: attachment.filename,
        originalFilename: attachment.originalFilename,
        mimeType: attachment.mimeType,
        size: attachment.size,
        url: attachment.url,
      })
      .from(attachment)
      .where(
        and(
          eq(attachment.transactionId, id),
          eq(attachment.userId, userId)
        )
      ),
  ]);

  return {
    ...row,
    tags: tagRows.map((t) => t.tag),
    attachments: attachmentRows,
  };
}

/**
 * Create a new transaction, optionally with tags.
 * Uses a database transaction to ensure atomicity.
 */
export async function createTransaction(
  userId: string,
  data: CreateTransactionInput
): Promise<TransactionDetail> {
  const { tags, ...transactionData } = data;

  const result = await db.transaction(async (tx) => {
    const inserted = await tx
      .insert(transaction)
      .values({
        userId,
        type: transactionData.type,
        amount: transactionData.amount,
        currency: transactionData.currency,
        date: transactionData.date,
        description: transactionData.description,
        categoryId: transactionData.categoryId,
        vendor: transactionData.vendor,
        source: transactionData.source,
        isTaxDeductible: transactionData.isTaxDeductible,
        taxRate: transactionData.taxRate,
        taxAmount: transactionData.taxAmount,
        notes: transactionData.notes,
      })
      .returning();

    const created = inserted[0];
    if (!created) {
      throw new Error("Failed to create transaction");
    }

    // Insert tags if provided
    if (tags && tags.length > 0) {
      await tx.insert(transactionTag).values(
        tags.map((tag) => ({
          transactionId: created.id,
          tag,
        }))
      );
    }

    return created;
  });

  // Fetch the full record with category info
  const detail = await getTransactionById(userId, result.id);
  if (!detail) {
    throw new Error("Failed to retrieve created transaction");
  }
  return detail;
}

/**
 * Update an existing transaction and replace its tags.
 * Verifies ownership before making changes.
 */
export async function updateTransaction(
  userId: string,
  id: string,
  data: UpdateTransactionInput
): Promise<TransactionDetail> {
  const { tags, ...updateData } = data;

  // Verify ownership
  const existing = await db
    .select({ id: transaction.id })
    .from(transaction)
    .where(and(eq(transaction.id, id), eq(transaction.userId, userId)));

  if (existing.length === 0) {
    throw new Error("Transaction not found or access denied");
  }

  await db.transaction(async (tx) => {
    // Only update if there are fields to update
    const hasFields = Object.values(updateData).some(
      (v) => v !== undefined
    );
    if (hasFields) {
      // Build a clean update object excluding undefined values
      const updateValues: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(updateData)) {
        if (value !== undefined) {
          updateValues[key] = value;
        }
      }
      await tx
        .update(transaction)
        .set(updateValues)
        .where(and(eq(transaction.id, id), eq(transaction.userId, userId)));
    }

    // Replace tags if provided
    if (tags !== undefined) {
      await tx
        .delete(transactionTag)
        .where(eq(transactionTag.transactionId, id));

      if (tags.length > 0) {
        await tx.insert(transactionTag).values(
          tags.map((tag) => ({
            transactionId: id,
            tag,
          }))
        );
      }
    }
  });

  const detail = await getTransactionById(userId, id);
  if (!detail) {
    throw new Error("Failed to retrieve updated transaction");
  }
  return detail;
}

/**
 * Delete a transaction. Cascading deletes will remove tags automatically.
 * Also cleans up attachment references by unlinking them.
 */
export async function deleteTransaction(
  userId: string,
  id: string
): Promise<void> {
  // Verify ownership
  const existing = await db
    .select({ id: transaction.id })
    .from(transaction)
    .where(and(eq(transaction.id, id), eq(transaction.userId, userId)));

  if (existing.length === 0) {
    throw new Error("Transaction not found or access denied");
  }

  // Unlink attachments before deleting the transaction
  // (onDelete: "set null" handles this at the DB level, but being explicit)
  await db
    .update(attachment)
    .set({ transactionId: null })
    .where(
      and(
        eq(attachment.transactionId, id),
        eq(attachment.userId, userId)
      )
    );

  await db
    .delete(transaction)
    .where(and(eq(transaction.id, id), eq(transaction.userId, userId)));
}

/**
 * Get aggregate summary of transactions for a date range:
 * total income, total expense, net profit, count, and monthly breakdown.
 */
export async function getTransactionSummary(
  userId: string,
  dateFrom: string,
  dateTo: string
): Promise<TransactionSummary> {
  const baseConditions = [
    eq(transaction.userId, userId),
    gte(transaction.date, dateFrom),
    lte(transaction.date, dateTo),
  ];

  // Aggregate totals by type
  const totals = await db
    .select({
      type: transaction.type,
      totalAmount: sum(transaction.amount),
      txCount: count(),
    })
    .from(transaction)
    .where(and(...baseConditions))
    .groupBy(transaction.type);

  let totalIncome = 0;
  let totalExpense = 0;
  let transactionCount = 0;

  for (const row of totals) {
    const amount = Number(row.totalAmount ?? 0);
    transactionCount += row.txCount;
    if (row.type === "income") {
      totalIncome = amount;
    } else if (row.type === "expense") {
      totalExpense = amount;
    }
  }

  // Monthly breakdown using date truncation to month
  const monthlyRows = await db
    .select({
      month: sql<string>`to_char(${transaction.date}, 'YYYY-MM')`,
      type: transaction.type,
      totalAmount: sum(transaction.amount),
      txCount: count(),
    })
    .from(transaction)
    .where(and(...baseConditions))
    .groupBy(
      sql`to_char(${transaction.date}, 'YYYY-MM')`,
      transaction.type
    )
    .orderBy(sql`to_char(${transaction.date}, 'YYYY-MM')`);

  // Pivot monthly rows into a single array per month
  const monthlyMap = new Map<
    string,
    { income: number; expense: number; count: number }
  >();

  for (const row of monthlyRows) {
    const existing = monthlyMap.get(row.month) ?? {
      income: 0,
      expense: 0,
      count: 0,
    };
    const amount = Number(row.totalAmount ?? 0);
    if (row.type === "income") {
      existing.income = amount;
    } else if (row.type === "expense") {
      existing.expense = amount;
    }
    existing.count += row.txCount;
    monthlyMap.set(row.month, existing);
  }

  const monthlyBreakdown: MonthlyAggregate[] = Array.from(
    monthlyMap.entries()
  ).map(([month, data]) => ({
    month,
    totalIncome: data.income,
    totalExpense: data.expense,
    netProfit: data.income - data.expense,
    transactionCount: data.count,
  }));

  return {
    totalIncome,
    totalExpense,
    netProfit: totalIncome - totalExpense,
    transactionCount,
    monthlyBreakdown,
  };
}
