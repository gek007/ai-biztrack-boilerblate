"use client";

import Link from "next/link";
import { ArrowLeftRight, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface RecentTransaction {
  id: string;
  type: "income" | "expense";
  amount: number;
  currency: string;
  date: string;
  description: string | null;
  categoryName: string | null;
}

interface RecentTransactionsProps {
  transactions: RecentTransaction[];
  isLoading?: boolean;
}

export function RecentTransactions({
  transactions,
  isLoading,
}: RecentTransactionsProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="space-y-1">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (!transactions.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
          <ArrowLeftRight className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="font-semibold mb-1">No transactions yet</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Start by adding your first income or expense.
        </p>
        <Button asChild size="sm">
          <Link href="/transactions/new">
            <Plus className="h-4 w-4 mr-2" />
            Add transaction
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div>
        {transactions.map((tx) => (
          <Link
            key={tx.id}
            href={`/transactions/${tx.id}`}
            className="flex items-center justify-between py-2 border-b last:border-b-0 hover:bg-muted/50 -mx-1 px-1 rounded-md transition-colors"
          >
            <div className="space-y-0.5 min-w-0">
              <p className="text-sm font-medium truncate">
                {tx.description || "Untitled"}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDate(tx.date)}
                {tx.categoryName && ` · ${tx.categoryName}`}
              </p>
            </div>
            <div className="flex items-center gap-2 ml-4 shrink-0">
              <Badge variant={tx.type === "income" ? "default" : "secondary"}>
                {tx.type}
              </Badge>
              <span
                className={cn(
                  "font-mono text-sm font-medium",
                  tx.type === "income" ? "text-primary" : "text-foreground"
                )}
              >
                {tx.type === "income" ? "+" : "-"}
                {formatCurrency(tx.amount, tx.currency)}
              </span>
            </div>
          </Link>
        ))}
      </div>
      <div className="pt-4">
        <Button variant="ghost" size="sm" asChild className="w-full">
          <Link href="/transactions">View all transactions</Link>
        </Button>
      </div>
    </div>
  );
}
