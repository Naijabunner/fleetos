"use client";

import { TriangleAlertIcon } from "lucide-react";
import { Bar, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Empty, EmptyDescription, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardTrend } from "../hooks";
import type { DashboardDateRange } from "../types";

// Reference categorical slots 1-3 (blue/orange/aqua) — the app's own
// --chart-1..5 tokens are aliases of its neutral brand ramp (near-monochrome),
// not a validated categorical set, so this chart defines its own per the
// dataviz skill's default palette instead of reusing those tokens.
const chartConfig = {
  totalGrossEarnings: { label: "Earnings", theme: { light: "#2a78d6", dark: "#3987e5" } },
  totalExpenses: { label: "Expenses", theme: { light: "#eb6834", dark: "#d95926" } },
  netRevenue: { label: "Net revenue", theme: { light: "#1baf7a", dark: "#199e70" } },
} satisfies ChartConfig;

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

interface DashboardTrendChartProps {
  range: DashboardDateRange;
}

export function DashboardTrendChart({ range }: DashboardTrendChartProps) {
  const { data, isLoading, isError, refetch } = useDashboardTrend(range);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Earnings, expenses &amp; net revenue</CardTitle>
      </CardHeader>
      <CardContent>
        {isError ? (
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertTitle>Couldn&apos;t load the trend chart</AlertTitle>
            <AlertDescription>Something went wrong fetching trend data.</AlertDescription>
            <AlertAction>
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                Retry
              </Button>
            </AlertAction>
          </Alert>
        ) : isLoading ? (
          <Skeleton className="aspect-video w-full" />
        ) : !data || data.length === 0 ? (
          <Empty>
            <EmptyTitle>No trend data for this period</EmptyTitle>
            <EmptyDescription>Try a different date range.</EmptyDescription>
          </Empty>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
            <ComposedChart data={data} barGap={4}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="periodLabel" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={72}
                tickFormatter={(value: number) => formatCurrency(value)}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar
                dataKey="totalGrossEarnings"
                fill="var(--color-totalGrossEarnings)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="totalExpenses"
                fill="var(--color-totalExpenses)"
                radius={[4, 4, 0, 0]}
              />
              <Line
                dataKey="netRevenue"
                stroke="var(--color-netRevenue)"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </ComposedChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
