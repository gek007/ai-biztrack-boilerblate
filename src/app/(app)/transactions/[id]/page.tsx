"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TransactionDetail } from "@/components/biztrack/transaction-detail";

interface TransactionPageProps {
  params: Promise<{ id: string }>;
}

export default function TransactionPage({ params }: TransactionPageProps) {
  const { id } = use(params);

  return (
    <div className="space-y-6 py-6 max-w-3xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/transactions">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Back to transactions</span>
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Transaction Details
          </h1>
          <p className="text-sm text-muted-foreground">
            View and manage transaction information
          </p>
        </div>
      </div>

      <TransactionDetail transactionId={id} />
    </div>
  );
}
