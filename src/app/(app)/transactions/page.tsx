"use client";

import * as React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  TransactionFilters,
  type TransactionFilters as IFilters,
} from "@/components/biztrack/transaction-filters";
import {
  TransactionList,
  type Transaction,
} from "@/components/biztrack/transaction-list";

const PAGE_LIMIT = 20;

interface ApiResponse {
  data: Transaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function TransactionsPage() {
  const [filters, setFilters] = React.useState<IFilters>({});
  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [total, setTotal] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(true);

  const fetchTransactions = React.useCallback(
    async (currentFilters: IFilters, currentPage: number) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (currentFilters.type && currentFilters.type !== "all") {
          params.set("type", currentFilters.type);
        }
        if (currentFilters.categoryId) {
          params.set("categoryId", currentFilters.categoryId);
        }
        if (currentFilters.dateFrom) {
          params.set("dateFrom", currentFilters.dateFrom);
        }
        if (currentFilters.dateTo) {
          params.set("dateTo", currentFilters.dateTo);
        }
        if (currentFilters.search) {
          params.set("search", currentFilters.search);
        }
        params.set("page", String(currentPage));
        params.set("limit", String(PAGE_LIMIT));

        const res = await fetch(`/api/transactions?${params.toString()}`);
        if (!res.ok) throw new Error();
        const json = (await res.json()) as ApiResponse;
        setTransactions(json.data ?? []);
        setTotal(json.pagination?.total ?? 0);
        setTotalPages(json.pagination?.totalPages ?? 0);
      } catch {
        toast.error("Failed to load transactions.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  React.useEffect(() => {
    fetchTransactions(filters, page);
  }, [filters, page, fetchTransactions]);

  const handleFilterChange = React.useCallback((newFilters: IFilters) => {
    setPage(1);
    setFilters(newFilters);
  }, []);

  const handleDelete = React.useCallback(
    async (id: string) => {
      try {
        const res = await fetch(`/api/transactions/${id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error();
        toast.success("Transaction deleted.");
        fetchTransactions(filters, page);
      } catch {
        toast.error("Failed to delete transaction.");
      }
    },
    [filters, page, fetchTransactions]
  );

  return (
    <div className="space-y-6 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
          <p className="text-sm text-muted-foreground">
            {loading
              ? "Loading..."
              : `${total} transaction${total !== 1 ? "s" : ""}`}
          </p>
        </div>
        <Button asChild>
          <Link href="/transactions/new">
            <Plus className="h-4 w-4 mr-2" />
            Add Transaction
          </Link>
        </Button>
      </div>

      <TransactionFilters
        onFilterChange={handleFilterChange}
        isLoading={loading}
      />

      <TransactionList
        transactions={transactions}
        isLoading={loading}
        onDelete={handleDelete}
      />

      {totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
