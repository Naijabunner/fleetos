"use client";

import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import {
  AuditLogTable,
  EarningsTable,
  ExpensesTable,
  PayablesTable,
  RemittancesTable,
  SettlementSummary,
} from "../components";
import { useSettlement } from "../hooks/use-settlement";

export function SettlementDetailPage({ id }: { id: string }) {
  const { data: settlement, isLoading } = useSettlement(id);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/settlements"
        className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-3.5" />
        Back to settlements
      </Link>

      {isLoading || !settlement ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <>
          <SettlementSummary settlement={settlement} />

          <div className="grid gap-4 rounded-xl border border-border bg-card p-4">
            <EarningsTable
              settlementId={settlement.id}
              earnings={settlement.earnings}
              isEditable={settlement.status === "DRAFT"}
            />
            <ExpensesTable
              settlementId={settlement.id}
              expenses={settlement.expenses}
              isEditable={settlement.status === "DRAFT"}
            />
            <PayablesTable
              settlementId={settlement.id}
              payables={settlement.payables}
              isEditable={settlement.status === "DRAFT"}
            />
            <RemittancesTable
              settlementId={settlement.id}
              remittances={settlement.remittances}
              isEditable={settlement.status === "DRAFT"}
            />
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <AuditLogTable auditLogs={settlement.auditLogs} />
          </div>
        </>
      )}
    </div>
  );
}
