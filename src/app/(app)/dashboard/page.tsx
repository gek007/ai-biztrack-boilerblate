"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeftRight,
  BarChart3,
  CircleDollarSign,
  PieChart,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { CategoryDonut } from "@/components/biztrack/category-donut";
import { IncomeExpenseChart } from "@/components/biztrack/income-expense-chart";
import { IncomeExpensePie } from "@/components/biztrack/income-expense-pie";
import { RecentTransactions } from "@/components/biztrack/recent-transactions";
import { StatCard } from "@/components/biztrack/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/format";

// ─── Types ────────────────────────────────────────────────────────────────────

interface DashboardOverview {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  transactionCount: number;
  recentTransactions: RecentTransaction[];
  monthlyBreakdown: MonthlyData[];
  topCategories: CategoryData[];
}

interface RecentTransaction {
  id: string;
  type: "income" | "expense";
  amount: number;
  currency: string;
  date: string;
  description: string | null;
  categoryName: string | null;
}

interface MonthlyData {
  month: string;
  income: number;
  expenses: number;
}

interface CategoryData {
  name: string;
  total: number;
  percentage: number;
}

// ─── Period options ───────────────────────────────────────────────────────────

type Period = "this_month" | "last_month" | "this_quarter" | "this_year";

const PERIOD_LABELS: Record<Period, string> = {
  this_month: "This Month",
  last_month: "Last Month",
  this_quarter: "This Quarter",
  this_year: "This Year",
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [period, setPeriod] = useState<Period>("this_month");
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async (selectedPeriod: Period) => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/dashboard/overview?period=${selectedPeriod}`
      );
      if (!response.ok) {
        throw new Error("Failed to load dashboard data");
      }
      const result = await response.json();
      setData(result);
    } catch {
      toast.error("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard(period);
  }, [period, fetchDashboard]);

  const handlePeriodChange = (value: string) => {
    setPeriod(value as Period);
  };

  return (
    <div className="space-y-8 py-2">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
            Overview
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Dashboard
          </h1>
        </div>
        <Select value={period} onValueChange={handlePeriodChange}>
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

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="Net Profit"
          value={loading ? "—" : formatCurrency(data?.netProfit ?? 0)}
          changeType={data && data.netProfit >= 0 ? "positive" : "negative"}
        />
        <StatCard
          title="Total Income"
          value={loading ? "—" : formatCurrency(data?.totalIncome ?? 0)}
          icon={TrendingUp}
        />
        <StatCard
          title="Total Expenses"
          value={loading ? "—" : formatCurrency(data?.totalExpenses ?? 0)}
          icon={TrendingDown}
        />
        <StatCard
          title="Transactions"
          value={loading ? "—" : String(data?.transactionCount ?? 0)}
          icon={ArrowLeftRight}
        />
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
              Income vs Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <IncomeExpenseChart
              data={data?.monthlyBreakdown ?? []}
              isLoading={loading}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-4 w-4 text-muted-foreground" />
              Top Categories
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryDonut
              data={data?.topCategories ?? []}
              isLoading={loading}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
            Income vs expenses (totals)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <IncomeExpensePie
            totalIncome={data?.totalIncome ?? 0}
            totalExpenses={data?.totalExpenses ?? 0}
            isLoading={loading}
          />
        </CardContent>
      </Card>

      {/* Recent transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <RecentTransactions
            transactions={data?.recentTransactions ?? []}
            isLoading={loading}
          />
        </CardContent>
      </Card>
    </div>
  );
}
