"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TransactionForm } from "@/components/biztrack/transaction-form";
import type { CreateTransactionInput } from "@/lib/validations/transaction";

interface Category {
  id: string;
  name: string;
  type: "income" | "expense" | "both";
}

export default function NewTransactionPage() {
  const router = useRouter();
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data: Category[]) => setCategories(data))
      .catch(() => {});
  }, []);

  const handleSubmit = async (data: CreateTransactionInput) => {
    setIsSubmitting(true);
    try {
      const body = {
        ...data,
        amount: data.amount.toFixed(2),
        taxRate:
          data.taxRate !== undefined ? data.taxRate.toFixed(2) : undefined,
        taxAmount:
          data.taxAmount !== undefined ? data.taxAmount.toFixed(2) : undefined,
      };
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(err.error ?? "Failed to create transaction");
      }
      toast.success("Transaction created.");
      router.push("/transactions");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create transaction."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 py-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/transactions">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Back to transactions</span>
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">New Transaction</h1>
          <p className="text-sm text-muted-foreground">
            Add a new income or expense entry
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <TransactionForm
            onSubmit={handleSubmit}
            isLoading={isSubmitting}
            categories={categories}
          />
        </CardContent>
      </Card>
    </div>
  );
}
