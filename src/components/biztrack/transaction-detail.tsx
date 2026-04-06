"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Pencil,
  Receipt,
  Tag,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { TransactionForm } from "./transaction-form";
import { AttachmentList } from "./attachment-list";
import type { CreateTransactionInput } from "@/lib/validations/transaction";

interface TransactionData {
  id: string;
  type: "income" | "expense";
  amount: string;
  currency: string;
  date: string;
  description: string | null;
  categoryId: string | null;
  categoryName: string | null;
  vendor: string | null;
  source: string | null;
  isTaxDeductible: boolean;
  taxRate: string | null;
  taxAmount: string | null;
  notes: string | null;
  tags: string[];
}

interface Category {
  id: string;
  name: string;
  type: "income" | "expense" | "both";
}

interface TransactionDetailProps {
  transactionId: string;
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5">
        {label}
      </p>
      <div className="text-sm">{value}</div>
    </div>
  );
}

export function TransactionDetail({ transactionId }: TransactionDetailProps) {
  const router = useRouter();
  const [tx, setTx] = React.useState<TransactionData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [isEditing, setIsEditing] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [categories, setCategories] = React.useState<Category[]>([]);

  const fetchTransaction = React.useCallback(async () => {
    try {
      const res = await fetch(`/api/transactions/${transactionId}`);
      if (!res.ok) throw new Error("Transaction not found");
      const data = (await res.json()) as TransactionData;
      setTx(data);
    } catch {
      toast.error("Failed to load transaction.");
    } finally {
      setLoading(false);
    }
  }, [transactionId]);

  React.useEffect(() => {
    fetchTransaction();
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data: Category[]) => setCategories(data))
      .catch(() => {});
  }, [fetchTransaction]);

  const handleUpdate = async (data: CreateTransactionInput) => {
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
      const res = await fetch(`/api/transactions/${transactionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Update failed");
      await fetchTransaction();
      setIsEditing(false);
      toast.success("Transaction updated.");
    } catch {
      toast.error("Failed to update transaction.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/transactions/${transactionId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      toast.success("Transaction deleted.");
      router.push("/transactions");
    } catch {
      toast.error("Failed to delete transaction.");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6 space-y-4">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-4 w-28" />
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-1">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!tx) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground mb-2">Transaction not found.</p>
        <Button asChild variant="link">
          <Link href="/transactions">Back to transactions</Link>
        </Button>
      </div>
    );
  }

  if (isEditing) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Edit Transaction</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsEditing(false)}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Cancel edit</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <TransactionForm
            onSubmit={handleUpdate}
            isLoading={isSubmitting}
            categories={categories}
            initialData={{
              type: tx.type,
              amount: parseFloat(tx.amount),
              currency: tx.currency,
              date: tx.date,
              isTaxDeductible: tx.isTaxDeductible,
              tags: tx.tags,
              ...(tx.description !== null && { description: tx.description }),
              ...(tx.categoryId !== null && { categoryId: tx.categoryId }),
              ...(tx.vendor !== null && { vendor: tx.vendor }),
              ...(tx.source !== null && { source: tx.source }),
              ...(tx.taxRate !== null && { taxRate: parseFloat(tx.taxRate) }),
              ...(tx.taxAmount !== null && { taxAmount: parseFloat(tx.taxAmount) }),
              ...(tx.notes !== null && { notes: tx.notes }),
            }}
          />
        </CardContent>
      </Card>
    );
  }

  const isIncome = tx.type === "income";

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div className="space-y-2">
              <Badge
                variant={isIncome ? "default" : "secondary"}
                className="capitalize gap-1"
              >
                {isIncome ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {tx.type}
              </Badge>
              <p
                className={cn(
                  "text-3xl font-bold font-mono tracking-tight",
                  isIncome ? "text-primary" : "text-destructive"
                )}
              >
                {isIncome ? "+" : "-"}
                {formatCurrency(tx.amount, tx.currency)}
              </p>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {formatDate(tx.date)}
              </div>
            </div>

            <div className="flex gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete transaction?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. The transaction and all its
                      attachments will be permanently deleted.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-white hover:bg-destructive/90"
                      onClick={handleDelete}
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          <Separator className="mb-6" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <DetailRow label="Description" value={tx.description} />
            <DetailRow label="Category" value={tx.categoryName} />
            {isIncome ? (
              <DetailRow label="Source" value={tx.source} />
            ) : (
              <DetailRow label="Vendor" value={tx.vendor} />
            )}
            {tx.isTaxDeductible ? (
              <DetailRow
                label="Tax Info"
                value={
                  <div className="flex items-center gap-2 flex-wrap">
                    <Receipt className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span>Tax deductible</span>
                    {tx.taxRate ? (
                      <span className="text-muted-foreground">
                        · {tx.taxRate}%
                      </span>
                    ) : null}
                    {tx.taxAmount ? (
                      <span className="text-muted-foreground">
                        · {formatCurrency(tx.taxAmount, tx.currency)}
                      </span>
                    ) : null}
                  </div>
                }
              />
            ) : null}
            <DetailRow label="Notes" value={tx.notes} />
            {tx.tags.length > 0 ? (
              <DetailRow
                label="Tags"
                value={
                  <div className="flex flex-wrap gap-1.5">
                    {tx.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="gap-1">
                        <Tag className="h-3 w-3" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                }
              />
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Attachments</CardTitle>
        </CardHeader>
        <CardContent>
          <AttachmentList transactionId={transactionId} />
        </CardContent>
      </Card>
    </div>
  );
}
