"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  /** Label displayed above the value (e.g. "Revenue") */
  title: string;
  /** Pre-formatted display value (e.g. "$24,580") */
  value: string;
  /** Optional change indicator (e.g. "+12.5%") */
  change?: string;
  /** Determines the color of the change indicator */
  changeType?: "positive" | "negative" | "neutral";
  /** Optional icon rendered in the top-right corner */
  icon?: LucideIcon;
  className?: string;
}

export function StatCard({
  title,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("relative overflow-hidden", className)}>
      <CardContent className="p-4 space-y-1">
        <p className="text-xs text-muted-foreground font-medium">{title}</p>
        <p className="text-2xl font-bold tracking-tight font-mono">{value}</p>
        {change ? (
          <p
            className={cn(
              "text-xs font-medium",
              changeType === "positive" && "text-primary",
              changeType === "negative" && "text-destructive",
              changeType === "neutral" && "text-muted-foreground"
            )}
          >
            {change}
          </p>
        ) : null}
        {Icon ? (
          <div className="absolute top-4 right-4 inline-flex items-center justify-center rounded-lg bg-primary/10 p-2 text-primary">
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
