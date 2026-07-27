"use client";

import { TriangleAlertIcon } from "lucide-react";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDashboardSummary } from "../hooks";
import { KpiCard } from "./kpi-card";
import type { DashboardDateRange } from "../types";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

interface KpiCardsProps {
  range: DashboardDateRange;
}

export function KpiCards({ range }: KpiCardsProps) {
  const { data: summary, isLoading, isError, refetch } = useDashboardSummary(range);

  if (isError) {
    return (
      <Alert variant="destructive">
        <TriangleAlertIcon />
        <AlertTitle>Couldn&apos;t load KPI totals</AlertTitle>
        <AlertDescription>Something went wrong fetching this period&apos;s numbers.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
        </AlertAction>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {summary && !summary.hasData && (
        <Badge variant="outline" className="w-fit">
          No data for this period
        </Badge>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <KpiCard
          title="Total Earnings"
          isLoading={isLoading}
          value={summary && formatCurrency(summary.totalEarnings)}
        />
        <KpiCard
          title="Total Expenses"
          isLoading={isLoading}
          value={summary && formatCurrency(summary.totalExpenses)}
        />
        <KpiCard
          title="Total Payables"
          isLoading={isLoading}
          value={summary && formatCurrency(summary.totalPayables)}
        />
        <KpiCard
          title="Total Remittances"
          isLoading={isLoading}
          value={summary && formatCurrency(summary.totalRemittance.amount)}
          subLabel={
            summary &&
            (summary.totalRemittance.direction === "to_company"
              ? "Owed to company"
              : "Owed to drivers")
          }
        />
        <KpiCard
          title="Net Revenue"
          isLoading={isLoading}
          value={summary && formatCurrency(summary.netRevenue)}
        />
        <KpiCard
          title="Active Drivers"
          isLoading={isLoading}
          value={summary && summary.activeDrivers.toString()}
        />
        <KpiCard
          title="Settlements This Period"
          isLoading={isLoading}
          value={summary && summary.settlementsThisPeriod.toString()}
        />
      </div>
    </div>
  );
}
