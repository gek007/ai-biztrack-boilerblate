"use client";

import { Cell, Pie, PieChart } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/format";

interface CategoryData {
  name: string;
  total: number;
  percentage: number;
}

interface CategoryDonutProps {
  data: CategoryData[];
  isLoading?: boolean;
}

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;

function getColor(index: number): string {
  return CHART_COLORS[index % CHART_COLORS.length] ?? "var(--chart-1)";
}

export function CategoryDonut({ data, isLoading }: CategoryDonutProps) {
  if (isLoading) {
    return <Skeleton className="h-[250px] w-full" />;
  }

  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-[250px] text-sm text-muted-foreground">
        No data available for this period
      </div>
    );
  }

  const chartConfig = data.reduce<ChartConfig>((acc, item, index) => {
    acc[item.name] = { label: item.name, color: getColor(index) };
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <ChartContainer config={chartConfig} className="h-[180px] w-full">
        <PieChart>
          <ChartTooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const item = payload[0];
              if (!item) return null;
              const entry = item.payload as CategoryData;
              return (
                <div className="grid min-w-[8rem] gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
                  <p className="font-medium">{entry.name}</p>
                  <p className="font-mono text-muted-foreground">
                    {formatCurrency(entry.total)}
                  </p>
                  <p className="text-muted-foreground">
                    {entry.percentage.toFixed(1)}%
                  </p>
                </div>
              );
            }}
          />
          <Pie
            data={data}
            dataKey="total"
            nameKey="name"
            innerRadius="50%"
            outerRadius="80%"
            strokeWidth={0}
          >
            {data.map((_, index) => (
              <Cell key={index} fill={getColor(index)} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {data.map((item, index) => (
          <div key={item.name} className="flex items-center gap-2 text-xs">
            <div
              className="h-2 w-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: getColor(index) }}
            />
            <span className="text-muted-foreground truncate">{item.name}</span>
            <span className="ml-auto font-medium shrink-0">
              {item.percentage.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
