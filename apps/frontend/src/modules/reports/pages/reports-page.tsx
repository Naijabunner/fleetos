"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrentUser } from "@/modules/auth/hooks";
import {
  DriverStatementReport,
  ExpenseBreakdownReport,
  OutstandingBalancesReport,
  SettlementSummaryReport,
  TrendReport,
  VehiclePerformanceReport,
  VoidAuditReport,
} from "../components";

export function ReportsPage() {
  const { data: user } = useCurrentUser();
  const canViewAudit = user?.role === "SUPER_ADMIN";

  return (
    <Tabs defaultValue="settlement-summary" className="flex flex-col gap-4">
      <TabsList className="flex-wrap">
        <TabsTrigger value="settlement-summary">Settlement Summary</TabsTrigger>
        <TabsTrigger value="driver-statement">Driver Statement</TabsTrigger>
        <TabsTrigger value="outstanding-balances">Outstanding Balances</TabsTrigger>
        <TabsTrigger value="expense-breakdown">Expense Breakdown</TabsTrigger>
        <TabsTrigger value="vehicle-performance">Vehicle Performance</TabsTrigger>
        <TabsTrigger value="trend">Trend</TabsTrigger>
        {canViewAudit && <TabsTrigger value="void-audit">Void / Audit</TabsTrigger>}
      </TabsList>

      <TabsContent value="settlement-summary">
        <SettlementSummaryReport />
      </TabsContent>
      <TabsContent value="driver-statement">
        <DriverStatementReport />
      </TabsContent>
      <TabsContent value="outstanding-balances">
        <OutstandingBalancesReport />
      </TabsContent>
      <TabsContent value="expense-breakdown">
        <ExpenseBreakdownReport />
      </TabsContent>
      <TabsContent value="vehicle-performance">
        <VehiclePerformanceReport />
      </TabsContent>
      <TabsContent value="trend">
        <TrendReport />
      </TabsContent>
      {canViewAudit && (
        <TabsContent value="void-audit">
          <VoidAuditReport />
        </TabsContent>
      )}
    </Tabs>
  );
}
