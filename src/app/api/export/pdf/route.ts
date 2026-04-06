import { headers } from "next/headers";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transaction, category, transactionTag } from "@/lib/schema";
import { eq, and, ilike, gte, lte, desc, asc, or, sum } from "drizzle-orm";

// ---------------------------------------------------------------------------
// GET /api/export/pdf — export transactions as PDF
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

    // Fetch transactions and summary totals in parallel
    const [rows, summaryRows] = await Promise.all([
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
          isTaxDeductible: transaction.isTaxDeductible,
          taxRate: transaction.taxRate,
          taxAmount: transaction.taxAmount,
          notes: transaction.notes,
        })
        .from(transaction)
        .leftJoin(category, eq(transaction.categoryId, category.id))
        .where(whereClause)
        .orderBy(orderFn(sortColumn)),

      db
        .select({
          type: transaction.type,
          totalAmount: sum(transaction.amount),
        })
        .from(transaction)
        .where(whereClause)
        .groupBy(transaction.type),
    ]);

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

    // Calculate summary totals
    let totalIncome = 0;
    let totalExpenses = 0;

    for (const row of summaryRows) {
      const amount = Number(row.totalAmount ?? 0);
      if (row.type === "income") {
        totalIncome = amount;
      } else if (row.type === "expense") {
        totalExpenses = amount;
      }
    }

    const netProfit = totalIncome - totalExpenses;

    // Generate PDF
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

    // Title
    doc.setFontSize(18);
    doc.text("Transaction Report", 14, 20);

    // Date range subtitle
    doc.setFontSize(10);
    const dateRangeLabel = buildDateRangeLabel(dateFrom, dateTo);
    doc.text(dateRangeLabel, 14, 28);

    // Generated date
    doc.setFontSize(8);
    doc.text(
      `Generated: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`,
      14,
      33
    );

    // Summary section
    doc.setFontSize(11);
    doc.text("Summary", 14, 42);
    doc.setFontSize(9);
    doc.text(`Total Income: ${formatCurrencyValue(totalIncome)}`, 14, 48);
    doc.text(`Total Expenses: ${formatCurrencyValue(totalExpenses)}`, 14, 53);
    doc.text(`Net Profit: ${formatCurrencyValue(netProfit)}`, 14, 58);
    doc.text(`Total Transactions: ${rows.length}`, 14, 63);

    // Transaction table
    const tableHead = [
      ["Date", "Type", "Amount", "Category", "Description", "Vendor/Source", "Tax Ded.", "Tags"],
    ];

    const tableBody = rows.map((row) => [
      row.date,
      row.type.charAt(0).toUpperCase() + row.type.slice(1),
      formatCurrencyValue(Number(row.amount)),
      row.categoryName ?? "",
      row.description ?? "",
      row.vendor ?? row.source ?? "",
      row.isTaxDeductible ? "Yes" : "No",
      (tagsMap.get(row.id) ?? []).join(", "),
    ]);

    autoTable(doc, {
      startY: 70,
      head: tableHead,
      body: tableBody,
      theme: "striped",
      styles: { fontSize: 7, cellPadding: 2 },
      headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: "bold" },
      columnStyles: {
        0: { cellWidth: 24 },
        1: { cellWidth: 18 },
        2: { cellWidth: 24, halign: "right" },
        3: { cellWidth: 28 },
        4: { cellWidth: 50 },
        5: { cellWidth: 35 },
        6: { cellWidth: 16 },
        7: { cellWidth: 35 },
      },
    });

    // Output as buffer
    const pdfOutput = doc.output("arraybuffer");

    return new Response(pdfOutput, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="transactions-${new Date().toISOString().slice(0, 10)}.pdf"`,
      },
    });
  } catch (error) {
    console.error("GET /api/export/pdf error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Build a human-readable date range label from optional filter values.
 */
function buildDateRangeLabel(
  dateFrom: string | null,
  dateTo: string | null
): string {
  if (dateFrom && dateTo) {
    return `Period: ${dateFrom} to ${dateTo}`;
  }
  if (dateFrom) {
    return `From: ${dateFrom}`;
  }
  if (dateTo) {
    return `Up to: ${dateTo}`;
  }
  return "Period: All time";
}

/**
 * Format a number as USD currency string for the PDF report.
 */
function formatCurrencyValue(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
