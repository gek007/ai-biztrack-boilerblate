"use client";

import { Cell, Pie, PieChart } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/format";

interface IncomeExpensePieProps {
  totalIncome: number;
  totalExpenses: number;
  isLoading?: boolean;
}

type Segment = { name: string; value: number };

const chartConfig = {
  Income: { label: "Income", color: "var(--chart-1)" },
  Expenses: { label: "Expenses", color: "var(--chart-2)" },
} satisfies ChartConfig;

function getColor(name: string): string {
  return chartConfig[name as keyof typeof chartConfig]?.color ?? "var(--chart-1)";
}

export function IncomeExpensePie({
  totalIncome,
  totalExpenses,
  isLoading,
}: IncomeExpensePieProps) {
  if (isLoading) {
    return <Skeleton className="h-[250px] w-full" />;
  }

  const chartData: Segment[] = [
    { name: "Income", value: totalIncome },
    { name: "Expenses", value: totalExpenses },
  ].filter((d) => d.value > 0);

  if (!chartData.length) {
    return (
      <div className="flex items-center justify-center h-[250px] text-sm text-muted-foreground">
        No income or expenses for this period
      </div>
    );
  }

  const total = chartData.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="space-y-4">
      <ChartContainer config={chartConfig} className="h-[200px] w-full max-w-md mx-auto">
        <PieChart>
          <ChartTooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const item = payload[0];
              if (!item) return null;
              const entry = item.payload as Segment;
              const pct = total > 0 ? (entry.value / total) * 100 : 0;
              return (
                <div className="grid min-w-[8rem] gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
                  <p className="font-medium">{entry.name}</p>
                  <p className="font-mono text-muted-foreground">
                    {formatCurrency(entry.value)}
                  </p>
                  <p className="text-muted-foreground">{pct.toFixed(1)}%</p>
                </div>
              );
            }}
          />
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius="48%"
            outerRadius="80%"
            strokeWidth={0}
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={getColor(entry.name)} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2 max-w-md mx-auto">
        {chartData.map((item) => {
          const pct = total > 0 ? (item.value / total) * 100 : 0;
          return (
            <div key={item.name} className="flex items-center gap-2 text-xs">
              <div
                className="h-2 w-2 shrink-0 rounded-[2px]"
                style={{ backgroundColor: getColor(item.name) }}
              />
              <span className="text-muted-foreground truncate">{item.name}</span>
              <span className="ml-auto font-medium shrink-0">
                {pct.toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
