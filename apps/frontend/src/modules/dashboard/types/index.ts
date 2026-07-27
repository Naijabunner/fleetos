export interface DashboardDateRange {
  from: string;
  to: string;
}

export interface DashboardSummary {
  totalEarnings: number;
  totalExpenses: number;
  totalPayables: number;
  totalRemittance: { amount: number; direction: "to_company" | "to_driver" };
  netRevenue: number;
  activeDrivers: number;
  settlementsThisPeriod: number;
  hasData: boolean;
  hasAnySettlements: boolean;
}

export interface DashboardTrendPoint {
  periodLabel: string;
  totalGrossEarnings: number;
  totalExpenses: number;
  netRevenue: number;
}

export type AttentionPendingType = "remittance" | "payable" | "both";

export interface AttentionItem {
  settlementId: string;
  driverName: string;
  periodStart: string;
  periodEnd: string;
  pendingType: AttentionPendingType;
  daysPending: number;
}
