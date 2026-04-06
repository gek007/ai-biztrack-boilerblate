import { headers } from "next/headers";
import Papa from "papaparse";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transaction, category, transactionTag } from "@/lib/schema";
import { eq, and, ilike, gte, lte, desc, asc, or } from "drizzle-orm";

// ---------------------------------------------------------------------------
// GET /api/export/csv — export transactions as CSV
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
          ilike(transaction.source, `%${search}%`)
        )!
      );
    }

    const whereClause = and(...conditions);

    const sortColumn =
      sort === "amount" ? transaction.amount
      : sort === "createdAt" ? transaction.createdAt
      : transaction.date;
    const orderFn = order === "asc" ? asc : desc;

    const rows = await db
      .select({
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amount,
        currency: transaction.currency,
        date: transaction.date,
        description: transaction.description,
        categoryName: category.name,
        vendor: transaction.vendor,
        source: transaction.source,
        isTaxDeductible: transaction.isTaxDeductible,
        taxRate: transaction.taxRate,
        taxAmount: transaction.taxAmount,
        notes: transaction.notes,
      })
      .from(transaction)
      .leftJoin(category, eq(transaction.categoryId, category.id))
      .where(whereClause)
      .orderBy(orderFn(sortColumn));

    // Fetch tags for all transactions
    const txIds = rows.map((r) => r.id);
    const tagsMap = new Map<string, string[]>();

    if (txIds.length > 0) {
      const tagRows = await db
        .select({
          transactionId: transactionTag.transactionId,
          tag: transactionTag.tag,
        })
        .from(transactionTag)
        .where(
          or(...txIds.map((txId) => eq(transactionTag.transactionId, txId)))!
        );

      for (const row of tagRows) {
        const existing = tagsMap.get(row.transactionId) ?? [];
        existing.push(row.tag);
        tagsMap.set(row.transactionId, existing);
      }
    }

    // Build CSV data
    const csvData = rows.map((row) => ({
      Date: row.date,
      Type: row.type,
      Amount: row.amount,
      Currency: row.currency,
      Category: row.categoryName ?? "",
      Description: row.description ?? "",
      Vendor: row.vendor ?? "",
      Source: row.source ?? "",
      "Tax Deductible": row.isTaxDeductible ? "Yes" : "No",
      "Tax Rate": row.taxRate ?? "",
      "Tax Amount": row.taxAmount ?? "",
      Tags: (tagsMap.get(row.id) ?? []).join(", "),
      Notes: row.notes ?? "",
    }));

    const csv = Papa.unparse(csvData);

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="transactions-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (error) {
    console.error("GET /api/export/csv error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
