import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transaction, category } from "@/lib/schema";
import { eq, and, gte, lte, desc, sql, count, sum } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Return the first and last day of the current month as YYYY-MM-DD strings. */
function getCurrentMonthRange(): { from: string; to: string } {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed
  const from = `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month + 1, 0).getDate();
  const to = `${year}-${String(month + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  return { from, to };
}

function getLastMonthRange(): { from: string; to: string } {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const year = d.getFullYear();
  const month = d.getMonth();
  const from = `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month + 1, 0).getDate();
  const to = `${year}-${String(month + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  return { from, to };
}

function getCurrentQuarterRange(): { from: string; to: string } {
  const now = new Date();
  const quarter = Math.floor(now.getMonth() / 3);
  const startMonth = quarter * 3;
  const year = now.getFullYear();
  const from = `${year}-${String(startMonth + 1).padStart(2, "0")}-01`;
  const endMonth = startMonth + 2;
  const lastDay = new Date(year, endMonth + 1, 0).getDate();
  const to = `${year}-${String(endMonth + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  return { from, to };
}

function getCurrentYearRange(): { from: string; to: string } {
  const year = new Date().getFullYear();
  return { from: `${year}-01-01`, to: `${year}-12-31` };
}

function getDateRange(
  period: string,
  dateFrom: string | null,
  dateTo: string | null
): { from: string; to: string } {
  switch (period) {
    case "last_month":
      return getLastMonthRange();
    case "this_quarter":
      return getCurrentQuarterRange();
    case "this_year":
      return getCurrentYearRange();
    case "custom":
      if (dateFrom && dateTo) {
        return { from: dateFrom, to: dateTo };
      }
      return getCurrentMonthRange();
    case "this_month":
    default:
      return getCurrentMonthRange();
  }
}

// ---------------------------------------------------------------------------
// GET /api/dashboard/overview
// ---------------------------------------------------------------------------

export async function GET(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const period = url.searchParams.get("period") || "this_month";
    const dateFrom = url.searchParams.get("dateFrom");
    const dateTo = url.searchParams.get("dateTo");

    const range = getDateRange(period, dateFrom, dateTo);
    const userId = session.user.id;

    const baseConditions = [
      eq(transaction.userId, userId),
      gte(transaction.date, range.from),
      lte(transaction.date, range.to),
    ];

    // Run all queries in parallel
    const [
      summaryRows,
      txCountResult,
      monthlyRows,
      topExpenseRows,
      recentRows,
    ] = await Promise.all([
      // Total income and expenses
      db
        .select({
          type: transaction.type,
          total: sum(transaction.amount),
        })
        .from(transaction)
        .where(and(...baseConditions))
        .groupBy(transaction.type),

      // Transaction count
      db
        .select({ total: count() })
        .from(transaction)
        .where(and(...baseConditions)),

      // Monthly breakdown (income vs expenses per month)
      db
        .select({
          month: sql<string>`to_char(${transaction.date}::date, 'YYYY-MM')`,
          type: transaction.type,
          total: sum(transaction.amount),
        })
        .from(transaction)
        .where(and(...baseConditions))
        .groupBy(sql`to_char(${transaction.date}::date, 'YYYY-MM')`, transaction.type)
        .orderBy(sql`to_char(${transaction.date}::date, 'YYYY-MM')`),

      // Top 5 expense categories
      db
        .select({
          categoryId: transaction.categoryId,
          categoryName: category.name,
          categoryIcon: category.icon,
          categoryColor: category.color,
          total: sum(transaction.amount),
        })
        .from(transaction)
        .leftJoin(category, eq(transaction.categoryId, category.id))
        .where(
          and(
            ...baseConditions,
            eq(transaction.type, "expense")
          )
        )
        .groupBy(
          transaction.categoryId,
          category.name,
          category.icon,
          category.color
        )
        .orderBy(desc(sum(transaction.amount)))
        .limit(5),

      // Recent 10 transactions
      db
        .select({
          id: transaction.id,
          type: transaction.type,
          amount: transaction.amount,
          currency: transaction.currency,
          date: transaction.date,
          description: transaction.description,
          categoryName: category.name,
          categoryIcon: category.icon,
          categoryColor: category.color,
          vendor: transaction.vendor,
          source: transaction.source,
        })
        .from(transaction)
        .leftJoin(category, eq(transaction.categoryId, category.id))
        .where(and(eq(transaction.userId, userId)))
        .orderBy(desc(transaction.date), desc(transaction.createdAt))
        .limit(10),
    ]);

    // Parse summary
    let totalIncome = 0;
    let totalExpenses = 0;
    for (const row of summaryRows) {
      const amount = Number(row.total ?? 0);
      if (row.type === "income") totalIncome = amount;
      if (row.type === "expense") totalExpenses = amount;
    }

    // Build monthly breakdown map
    const monthlyMap = new Map<string, { income: number; expenses: number }>();
    for (const row of monthlyRows) {
      const month = row.month;
      if (!month) continue;
      const entry = monthlyMap.get(month) ?? { income: 0, expenses: 0 };
      const amount = Number(row.total ?? 0);
      if (row.type === "income") entry.income = amount;
      if (row.type === "expense") entry.expenses = amount;
      monthlyMap.set(month, entry);
    }
    const monthlyBreakdown = Array.from(monthlyMap.entries()).map(
      ([month, data]) => ({ month, ...data })
    );

    // Top expense categories
    const topExpenseCategories = topExpenseRows.map((row) => ({
      categoryId: row.categoryId,
      categoryName: row.categoryName ?? "Uncategorized",
      categoryIcon: row.categoryIcon,
      categoryColor: row.categoryColor,
      total: Number(row.total ?? 0),
    }));

    return Response.json({
      period,
      dateRange: range,
      totalIncome,
      totalExpenses,
      netProfit: totalIncome - totalExpenses,
      transactionCount: txCountResult[0]?.total ?? 0,
      monthlyBreakdown,
      topExpenseCategories,
      recentTransactions: recentRows,
    });
  } catch (error) {
    console.error("GET /api/dashboard/overview error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
