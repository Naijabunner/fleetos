"use client";

import { useState } from "react";

import { Spinner } from "@/components/ui/spinner";
import { useCurrentUser } from "@/modules/auth/hooks";
import {
  AttentionList,
  DashboardEmptyState,
  DashboardTrendChart,
  DateRangeFilter,
  KpiCards,
} from "../components";
import { getCurrentWeekRange } from "../constants";
import { useDashboardSummary } from "../hooks";

export function DashboardPage() {
  const { data: user, isLoading: isUserLoading } = useCurrentUser();
  const [range, setRange] = useState(getCurrentWeekRange);
  const { data: summary, isLoading: isSummaryLoading } = useDashboardSummary(range);

  if (isUserLoading) {
    return (
      <div className="flex h-full min-h-[40vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const showEmptyState = !isSummaryLoading && summary?.hasAnySettlements === false;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">
          Welcome back{user?.name ? `, ${user.name}` : ""}. Here&apos;s how your fleet is doing.
        </p>
      </div>

      {showEmptyState ? (
        <DashboardEmptyState />
      ) : (
        <>
          <DateRangeFilter value={range} onChange={setRange} />
          <KpiCards range={range} />
          <DashboardTrendChart range={range} />
          <AttentionList />
        </>
      )}
    </div>
  );
}
