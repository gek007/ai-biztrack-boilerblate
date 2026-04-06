"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Download,
  Receipt,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard } from "@/components/biztrack/stat-card";

// ─── Types ─────────────────────────────────────────────────────────────────────

type Period = "this_month" | "last_month" | "this_quarter" | "this_year";

const PERIOD_LABELS: Record<Period, string> = {
  this_month: "This Month",
  last_month: "Last Month",
  this_quarter: "This Quarter",
  this_year: "This Year",
};

interface MonthlyData {
  month: string;
  income: number;
  expenses: number;
}

interface OverviewData {
  dateRange: { from: string; to: string };
  monthlyBreakdown: MonthlyData[];
}

interface TransactionRow {
  id: string;
  type: "income" | "expense";
  amount: string;
  currency: string;
  categoryId: string | null;
  categoryName: string | null;
  isTaxDeductible: boolean;
}

interface CategoryTaxRow {
  categoryName: string;
  totalExpenses: number;
  deductibleAmount: number;
  hasDeductible: boolean;
}

interface CashFlowRow extends MonthlyData {
  net: number;
  runningBalance: number;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

async function handleExport(url: string, filename: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Export failed");
    const blob = await res.blob();
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(href);
  } catch {
    toast.error("Export failed. Please try again.");
  }
}

function formatMonth(month: string): string {
  const [year, m] = month.split("-");
  const date = new Date(Number(year), Number(m) - 1, 1);
  return formatDate(date, "MMM yyyy");
}

function buildCategoryTaxRows(transactions: TransactionRow[]): CategoryTaxRow[] {
  const map = new Map<string, CategoryTaxRow>();

  for (const tx of transactions) {
    if (tx.type !== "expense") continue;
    const name = tx.categoryName ?? "Uncategorized";
    const amount = Number(tx.amount);
    const existing = map.get(name) ?? {
      categoryName: name,
      totalExpenses: 0,
      deductibleAmount: 0,
      hasDeductible: false,
    };
    existing.totalExpenses += amount;
    if (tx.isTaxDeductible) {
      existing.deductibleAmount += amount;
      existing.hasDeductible = true;
    }
    map.set(name, existing);
  }

  return Array.from(map.values()).sort(
    (a, b) => b.totalExpenses - a.totalExpenses
  );
}

function buildCashFlowRows(monthlyBreakdown: MonthlyData[]): CashFlowRow[] {
  let running = 0;
  return monthlyBreakdown.map((m) => {
    const net = m.income - m.expenses;
    running += net;
    return { ...m, net, runningBalance: running };
  });
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function ReportsPage() {
  const [period, setPeriod] = useState<Period>("this_month");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (selectedPeriod: Period) => {
    setLoading(true);
    try {
      const overviewRes = await fetch(
        `/api/dashboard/overview?period=${selectedPeriod}`
      );
      if (!overviewRes.ok) throw new Error("Failed to load overview");
      const overviewData: OverviewData = await overviewRes.json();
      setOverview(overviewData);

      const { from, to } = overviewData.dateRange;
      const txRes = await fetch(
        `/api/transactions?isTaxDeductible=true&dateFrom=${from}&dateTo=${to}&limit=500`
      );
      if (!txRes.ok) throw new Error("Failed to load transactions");
      const txData: { data: TransactionRow[] } = await txRes.json();
      setTransactions(txData.data);
    } catch {
      toast.error("Failed to load report data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(period);
  }, [period, fetchData]);

  const deductibleTransactions = transactions.filter(
    (tx) => tx.type === "expense" && tx.isTaxDeductible
  );
  const totalDeductible = deductibleTransactions.reduce(
    (sum, tx) => sum + Number(tx.amount),
    0
  );
  const estimatedSavings = totalDeductible * 0.25;

  const categoryRows = buildCategoryTaxRows(transactions);
  const cashFlowRows = overview
    ? buildCashFlowRows(overview.monthlyBreakdown)
    : [];

  const cashFlowTotals = cashFlowRows.reduce(
    (acc, row) => ({
      income: acc.income + row.income,
      expenses: acc.expenses + row.expenses,
      net: acc.net + row.net,
    }),
    { income: 0, expenses: 0, net: 0 }
  );

  const dateRange = overview?.dateRange;
  const yearStart = `${new Date().getFullYear()}-01-01`;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-sm text-muted-foreground">
            Financial summaries and tax insights
          </p>
        </div>
        <Select
          value={period}
          onValueChange={(v) => setPeriod(v as Period)}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(PERIOD_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="tax">
        <TabsList>
          <TabsTrigger value="tax" className="gap-2">
            <Receipt className="h-4 w-4" />
            Tax Summary
          </TabsTrigger>
          <TabsTrigger value="cashflow" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Cash Flow
          </TabsTrigger>
        </TabsList>

        {/* ── Tax Summary ───────────────────────────────────────── */}
        <TabsContent value="tax" className="space-y-6 mt-6">
          {loading ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4 space-y-2">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-7 w-28" />
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 space-y-2">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-7 w-28" />
                  </CardContent>
                </Card>
              </div>
              <Skeleton className="h-48 w-full" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <StatCard
                  title="Total Deductible Expenses"
                  value={formatCurrency(totalDeductible)}
                  icon={TrendingDown}
                  change={`${deductibleTransactions.length} transaction${deductibleTransactions.length !== 1 ? "s" : ""}`}
                  changeType="neutral"
                />
                <StatCard
                  title="Estimated Tax Savings"
                  value={formatCurrency(estimatedSavings)}
                  icon={TrendingUp}
                  change="~25% bracket estimate"
                  changeType="positive"
                />
              </div>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">
                    Deductible Expenses by Category
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handleExport(
                          `/api/export/csv?isTaxDeductible=true&dateFrom=${dateRange?.from ?? ""}&dateTo=${dateRange?.to ?? ""}`,
                          `tax-summary-${period}.csv`
                        )
                      }
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export CSV
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handleExport(
                          `/api/export/pdf`,
                          `tax-summary-${period}.pdf`
                        )
                      }
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export PDF
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {categoryRows.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
                        <Receipt className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <h3 className="font-semibold mb-1">
                        No expense data for this period
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Add expense transactions to see tax insights.
                      </p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-right">
                            Total Expenses
                          </TableHead>
                          <TableHead className="text-right">
                            Deductible Amount
                          </TableHead>
                          <TableHead className="text-center">
                            Tax Deductible?
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {categoryRows.map((row) => (
                          <TableRow key={row.categoryName}>
                            <TableCell className="font-medium">
                              {row.categoryName}
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm">
                              {formatCurrency(row.totalExpenses)}
                            </TableCell>
                            <TableCell className="text-right font-mono text-sm">
                              {row.deductibleAmount > 0
                                ? formatCurrency(row.deductibleAmount)
                                : "—"}
                            </TableCell>
                            <TableCell className="text-center">
                              {row.hasDeductible ? (
                                <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
                                  Yes
                                </Badge>
                              ) : (
                                <Badge variant="secondary">No</Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* ── Cash Flow ─────────────────────────────────────────── */}
        <TabsContent value="cashflow" className="space-y-6 mt-6">
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">
                  Monthly Cash Flow
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleExport(
                      `/api/export/csv?dateFrom=${yearStart}&dateTo=${today}`,
                      `cash-flow-${new Date().getFullYear()}.csv`
                    )
                  }
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                {cashFlowRows.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
                      <BarChart3 className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold mb-1">
                      No cash flow data for this period
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Add transactions to see monthly cash flow.
                    </p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Month</TableHead>
                        <TableHead className="text-right">Income</TableHead>
                        <TableHead className="text-right">Expenses</TableHead>
                        <TableHead className="text-right">Net</TableHead>
                        <TableHead className="text-right">
                          Running Balance
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {cashFlowRows.map((row) => (
                        <TableRow key={row.month}>
                          <TableCell className="font-medium">
                            {formatMonth(row.month)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm text-primary">
                            {formatCurrency(row.income)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm">
                            {formatCurrency(row.expenses)}
                          </TableCell>
                          <TableCell
                            className={cn(
                              "text-right font-mono text-sm font-medium",
                              row.net >= 0
                                ? "text-primary"
                                : "text-destructive"
                            )}
                          >
                            {row.net >= 0 ? "+" : ""}
                            {formatCurrency(row.net)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm text-muted-foreground">
                            {formatCurrency(row.runningBalance)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                    <TableFooter>
                      <TableRow>
                        <TableCell className="font-semibold">Total</TableCell>
                        <TableCell className="text-right font-mono font-semibold text-primary">
                          {formatCurrency(cashFlowTotals.income)}
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold">
                          {formatCurrency(cashFlowTotals.expenses)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            "text-right font-mono font-semibold",
                            cashFlowTotals.net >= 0
                              ? "text-primary"
                              : "text-destructive"
                          )}
                        >
                          {cashFlowTotals.net >= 0 ? "+" : ""}
                          {formatCurrency(cashFlowTotals.net)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-muted-foreground">
                          —
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  </Table>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
