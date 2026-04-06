import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  transaction,
  transactionTag,
  category,
} from "@/lib/schema";
import {
  eq,
  and,
  or,
  ilike,
  gte,
  lte,
  desc,
  asc,
  count,
} from "drizzle-orm";

// ---------------------------------------------------------------------------
// Validation schemas
// ---------------------------------------------------------------------------

const createTransactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  currency: z.string().min(1).max(10).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  description: z.string().max(500).optional(),
  categoryId: z.string().uuid().optional(),
  vendor: z.string().max(255).optional(),
  source: z.string().max(255).optional(),
  isTaxDeductible: z.boolean().optional(),
  taxRate: z.string().regex(/^\d+(\.\d{1,2})?$/).optional(),
  taxAmount: z.string().regex(/^\d+(\.\d{1,2})?$/).optional(),
  notes: z.string().max(2000).optional(),
  tags: z.array(z.string().min(1).max(50)).max(20).optional(),
});

// ---------------------------------------------------------------------------
// GET /api/transactions — list transactions with filtering and pagination
// ---------------------------------------------------------------------------

export async function GET(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const type = url.searchParams.get("type");
    const categoryId = url.searchParams.get("categoryId");
    const dateFrom = url.searchParams.get("dateFrom");
    const dateTo = url.searchParams.get("dateTo");
    const search = url.searchParams.get("search");
    const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || "20")));
    const sort = url.searchParams.get("sort") || "date";
    const order = url.searchParams.get("order") || "desc";

    // Build where conditions
    const conditions = [eq(transaction.userId, session.user.id)];

    if (type === "income" || type === "expense") {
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
          ilike(transaction.source, `%${search}%`),
          ilike(transaction.notes, `%${search}%`)
        )!
      );
    }

    const whereClause = and(...conditions);

    // Determine sort column
    const sortColumn =
      sort === "amount" ? transaction.amount
      : sort === "createdAt" ? transaction.createdAt
      : transaction.date;
    const orderFn = order === "asc" ? asc : desc;

    // Execute count and data queries in parallel
    const [totalResult, rows] = await Promise.all([
      db
        .select({ total: count() })
        .from(transaction)
        .where(whereClause),
      db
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
        })
        .from(transaction)
        .leftJoin(category, eq(transaction.categoryId, category.id))
        .where(whereClause)
        .orderBy(orderFn(sortColumn))
        .limit(limit)
        .offset((page - 1) * limit),
    ]);

    const total = totalResult[0]?.total ?? 0;

    return Response.json({
      data: rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/transactions error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ---------------------------------------------------------------------------
// POST /api/transactions — create a new transaction
// ---------------------------------------------------------------------------

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = createTransactionSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { tags, ...txData } = parsed.data;

    // Insert transaction
    const [newTransaction] = await db
      .insert(transaction)
      .values({
        userId: session.user.id,
        type: txData.type,
        amount: txData.amount,
        currency: txData.currency ?? "USD",
        date: txData.date,
        description: txData.description ?? null,
        categoryId: txData.categoryId ?? null,
        vendor: txData.vendor ?? null,
        source: txData.source ?? null,
        isTaxDeductible: txData.isTaxDeductible ?? false,
        taxRate: txData.taxRate ?? null,
        taxAmount: txData.taxAmount ?? null,
        notes: txData.notes ?? null,
      })
      .returning();

    if (!newTransaction) {
      return Response.json({ error: "Failed to create transaction" }, { status: 500 });
    }

    // Insert tags if provided
    if (tags && tags.length > 0) {
      await db.insert(transactionTag).values(
        tags.map((tag) => ({
          transactionId: newTransaction.id,
          tag,
        }))
      );
    }

    // Fetch tags for the response
    const createdTags = await db
      .select({ tag: transactionTag.tag })
      .from(transactionTag)
      .where(eq(transactionTag.transactionId, newTransaction.id));

    return Response.json(
      { ...newTransaction, tags: createdTags.map((t) => t.tag) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/transactions error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
