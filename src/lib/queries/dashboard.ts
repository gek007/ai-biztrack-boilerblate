import { eq, and, gte, lte, desc, sql, sum, count } from "drizzle-orm";
import { db } from "@/lib/db";
import { transaction, category } from "@/lib/schema";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DashboardOverview {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  transactionCount: number;
  monthlyBreakdown: MonthlyBreakdownItem[];
  topExpenseCategories: CategoryBreakdownItem[];
  topIncomeCategories: CategoryBreakdownItem[];
  recentTransactions: RecentTransactionItem[];
}

export interface MonthlyBreakdownItem {
  month: string;
  income: number;
  expenses: number;
}

export interface CategoryBreakdownItem {
  categoryId: string | null;
  categoryName: string;
  totalAmount: number;
}

export interface RecentTransactionItem {
  id: string;
  type: string;
  amount: string;
  currency: string;
  date: string;
  description: string | null;
  categoryName: string | null;
  vendor: string | null;
  source: string | null;
}

export interface TaxSummary {
  totalIncome: number;
  totalExpenses: number;
  deductibleExpenses: number;
  categoryBreakdown: TaxCategoryItem[];
}

export interface TaxCategoryItem {
  categoryId: string | null;
  categoryName: string;
  totalAmount: number;
  deductibleAmount: number;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

/**
 * Get a comprehensive dashboard overview for the given user and date range.
 * Includes totals, monthly breakdown, top categories, and recent transactions.
 */
export async function getDashboardOverview(
  userId: string,
  dateFrom?: string,
  dateTo?: string
): Promise<DashboardOverview> {
  // Base conditions: always scoped to the user
  const baseConditions = [eq(transaction.userId, userId)];
  if (dateFrom) {
    baseConditions.push(gte(transaction.date, dateFrom));
  }
  if (dateTo) {
    baseConditions.push(lte(transaction.date, dateTo));
  }
  const whereClause = and(...baseConditions)!;

  // Run all queries in parallel for performance
  const [
    totals,
    monthlyRows,
    topExpenseRows,
    topIncomeRows,
    recentRows,
  ] = await Promise.all([
    // 1. Aggregate totals by type
    db
      .select({
        type: transaction.type,
        totalAmount: sum(transaction.amount),
        txCount: count(),
      })
      .from(transaction)
      .where(whereClause)
      .groupBy(transaction.type),

    // 2. Monthly breakdown
    db
      .select({
        month: sql<string>`to_char(${transaction.date}, 'YYYY-MM')`,
        type: transaction.type,
        totalAmount: sum(transaction.amount),
      })
      .from(transaction)
      .where(whereClause)
      .groupBy(
        sql`to_char(${transaction.date}, 'YYYY-MM')`,
        transaction.type
      )
      .orderBy(sql`to_char(${transaction.date}, 'YYYY-MM')`),

    // 3. Top 5 expense categories
    db
      .select({
        categoryId: transaction.categoryId,
        categoryName: sql<string>`COALESCE(${category.name}, 'Uncategorized')`,
        totalAmount: sum(transaction.amount),
      })
      .from(transaction)
      .leftJoin(category, eq(transaction.categoryId, category.id))
      .where(and(...baseConditions, eq(transaction.type, "expense")))
      .groupBy(transaction.categoryId, category.name)
      .orderBy(desc(sum(transaction.amount)))
      .limit(5),

    // 4. Top 5 income categories
    db
      .select({
        categoryId: transaction.categoryId,
        categoryName: sql<string>`COALESCE(${category.name}, 'Uncategorized')`,
        totalAmount: sum(transaction.amount),
      })
      .from(transaction)
      .leftJoin(category, eq(transaction.categoryId, category.id))
      .where(and(...baseConditions, eq(transaction.type, "income")))
      .groupBy(transaction.categoryId, category.name)
      .orderBy(desc(sum(transaction.amount)))
      .limit(5),

    // 5. Last 10 transactions with category info
    db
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
      })
      .from(transaction)
      .leftJoin(category, eq(transaction.categoryId, category.id))
      .where(whereClause)
      .orderBy(desc(transaction.date), desc(transaction.createdAt))
      .limit(10),
  ]);

  // Process aggregate totals
  let totalIncome = 0;
  let totalExpenses = 0;
  let transactionCount = 0;

  for (const row of totals) {
    const amount = Number(row.totalAmount ?? 0);
    transactionCount += row.txCount;
    if (row.type === "income") {
      totalIncome = amount;
    } else if (row.type === "expense") {
      totalExpenses = amount;
    }
  }

  // Pivot monthly rows into a single array per month
  const monthlyMap = new Map<string, { income: number; expenses: number }>();

  for (const row of monthlyRows) {
    const existing = monthlyMap.get(row.month) ?? {
      income: 0,
      expenses: 0,
    };
    const amount = Number(row.totalAmount ?? 0);
    if (row.type === "income") {
      existing.income = amount;
    } else if (row.type === "expense") {
      existing.expenses = amount;
    }
    monthlyMap.set(row.month, existing);
  }

  const monthlyBreakdown: MonthlyBreakdownItem[] = Array.from(
    monthlyMap.entries()
  ).map(([month, data]) => ({
    month,
    income: data.income,
    expenses: data.expenses,
  }));

  // Convert category rows (numeric amounts stored as strings)
  const topExpenseCategories: CategoryBreakdownItem[] = topExpenseRows.map(
    (row) => ({
      categoryId: row.categoryId,
      categoryName: row.categoryName,
      totalAmount: Number(row.totalAmount ?? 0),
    })
  );

  const topIncomeCategories: CategoryBreakdownItem[] = topIncomeRows.map(
    (row) => ({
      categoryId: row.categoryId,
      categoryName: row.categoryName,
      totalAmount: Number(row.totalAmount ?? 0),
    })
  );

  return {
    totalIncome,
    totalExpenses,
    netProfit: totalIncome - totalExpenses,
    transactionCount,
    monthlyBreakdown,
    topExpenseCategories,
    topIncomeCategories,
    recentTransactions: recentRows,
  };
}

/**
 * Get a tax summary for a given year, including totals by category
 * and deductible expense breakdowns.
 */
export async function getTaxSummary(
  userId: string,
  year: number
): Promise<TaxSummary> {
  const yearStart = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;

  const baseConditions = [
    eq(transaction.userId, userId),
    gte(transaction.date, yearStart),
    lte(transaction.date, yearEnd),
  ];

  // Run totals and category breakdown in parallel
  const [totals, categoryRows] = await Promise.all([
    // Overall totals by type, plus deductible expenses
    db
      .select({
        type: transaction.type,
        totalAmount: sum(transaction.amount),
        deductibleAmount: sql<string>`SUM(
          CASE WHEN ${transaction.isTaxDeductible} = true THEN ${transaction.amount} ELSE 0 END
        )`,
      })
      .from(transaction)
      .where(and(...baseConditions))
      .groupBy(transaction.type),

    // Category-level breakdown with deductible amounts
    db
      .select({
        categoryId: transaction.categoryId,
        categoryName: sql<string>`COALESCE(${category.name}, 'Uncategorized')`,
        totalAmount: sum(transaction.amount),
        deductibleAmount: sql<string>`SUM(
          CASE WHEN ${transaction.isTaxDeductible} = true THEN ${transaction.amount} ELSE 0 END
        )`,
      })
      .from(transaction)
      .leftJoin(category, eq(transaction.categoryId, category.id))
      .where(and(...baseConditions))
      .groupBy(transaction.categoryId, category.name)
      .orderBy(desc(sum(transaction.amount))),
  ]);

  let totalIncome = 0;
  let totalExpenses = 0;
  let deductibleExpenses = 0;

  for (const row of totals) {
    const amount = Number(row.totalAmount ?? 0);
    const deductible = Number(row.deductibleAmount ?? 0);
    if (row.type === "income") {
      totalIncome = amount;
    } else if (row.type === "expense") {
      totalExpenses = amount;
      deductibleExpenses = deductible;
    }
  }

  const categoryBreakdown: TaxCategoryItem[] = categoryRows.map((row) => ({
    categoryId: row.categoryId,
    categoryName: row.categoryName,
    totalAmount: Number(row.totalAmount ?? 0),
    deductibleAmount: Number(row.deductibleAmount ?? 0),
  }));

  return {
    totalIncome,
    totalExpenses,
    deductibleExpenses,
    categoryBreakdown,
  };
}
