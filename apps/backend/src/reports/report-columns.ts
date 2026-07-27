import type { ReportColumn } from './report-export.types';
import type {
  DriverStatementRow,
  ExpenseBreakdownRow,
  OutstandingBalanceRow,
  SettlementSummaryRow,
  TrendRow,
  VehiclePerformanceRow,
  VoidAuditRow,
} from './reports.service';

function formatDate(value: unknown): string {
  return value instanceof Date ? value.toISOString().slice(0, 10) : '';
}

function formatDateTime(value: unknown): string {
  return value instanceof Date ? value.toISOString() : '';
}

function formatMoney(value: unknown): string {
  return typeof value === 'number' ? value.toFixed(2) : '';
}

function formatPercent(value: unknown): string {
  return typeof value === 'number' ? `${value.toFixed(1)}%` : '';
}

export const SETTLEMENT_SUMMARY_COLUMNS: ReportColumn<SettlementSummaryRow>[] = [
  { key: 'driverName', header: 'Driver' },
  { key: 'vehiclePlate', header: 'Vehicle' },
  { key: 'periodStart', header: 'Period start', format: formatDate },
  { key: 'periodEnd', header: 'Period end', format: formatDate },
  { key: 'grossEarnings', header: 'Gross earnings', align: 'right', format: formatMoney },
  { key: 'totalExpenses', header: 'Total expenses', align: 'right', format: formatMoney },
  { key: 'totalPayables', header: 'Total payables', align: 'right', format: formatMoney },
  { key: 'totalRemittance', header: 'Total remittance', align: 'right', format: formatMoney },
  { key: 'netBalance', header: 'Net balance', align: 'right', format: formatMoney },
  { key: 'status', header: 'Status' },
];

export const DRIVER_STATEMENT_COLUMNS: ReportColumn<DriverStatementRow>[] = [
  { key: 'periodStart', header: 'Period start', format: formatDate },
  { key: 'periodEnd', header: 'Period end', format: formatDate },
  { key: 'grossEarnings', header: 'Gross earnings', align: 'right', format: formatMoney },
  { key: 'totalExpenses', header: 'Expenses', align: 'right', format: formatMoney },
  { key: 'totalPayables', header: 'Payables', align: 'right', format: formatMoney },
  { key: 'totalRemittance', header: 'Remittance', align: 'right', format: formatMoney },
  { key: 'netBalance', header: 'Net balance', align: 'right', format: formatMoney },
  {
    key: 'cumulativeBalance',
    header: 'Cumulative balance',
    align: 'right',
    format: formatMoney,
  },
];

export const OUTSTANDING_BALANCES_COLUMNS: ReportColumn<OutstandingBalanceRow>[] = [
  { key: 'driverName', header: 'Driver' },
  { key: 'periodStart', header: 'Period start', format: formatDate },
  { key: 'periodEnd', header: 'Period end', format: formatDate },
  { key: 'pendingType', header: 'Pending type' },
  { key: 'amountPending', header: 'Amount pending', align: 'right', format: formatMoney },
  { key: 'daysPending', header: 'Days pending', align: 'right' },
];

export const EXPENSE_BREAKDOWN_COLUMNS: ReportColumn<ExpenseBreakdownRow>[] = [
  { key: 'categoryName', header: 'Category' },
  { key: 'totalAmount', header: 'Total amount', align: 'right', format: formatMoney },
  {
    key: 'percentageOfTotal',
    header: '% of total',
    align: 'right',
    format: formatPercent,
  },
  { key: 'entryCount', header: 'Entries', align: 'right' },
];

export const VEHICLE_PERFORMANCE_COLUMNS: ReportColumn<VehiclePerformanceRow>[] = [
  { key: 'vehiclePlate', header: 'Vehicle' },
  { key: 'totalEarnings', header: 'Total earnings', align: 'right', format: formatMoney },
  { key: 'totalExpenses', header: 'Total expenses', align: 'right', format: formatMoney },
  {
    key: 'netContribution',
    header: 'Net contribution',
    align: 'right',
    format: formatMoney,
  },
  { key: 'settlementCount', header: 'Settlements', align: 'right' },
  { key: 'distinctDriverCount', header: 'Distinct drivers', align: 'right' },
];

export const TREND_COLUMNS: ReportColumn<TrendRow>[] = [
  { key: 'periodLabel', header: 'Period' },
  {
    key: 'totalGrossEarnings',
    header: 'Gross earnings',
    align: 'right',
    format: formatMoney,
  },
  { key: 'totalExpenses', header: 'Expenses', align: 'right', format: formatMoney },
  { key: 'netRevenue', header: 'Net revenue', align: 'right', format: formatMoney },
];

export const VOID_AUDIT_COLUMNS: ReportColumn<VoidAuditRow>[] = [
  { key: 'settlementId', header: 'Settlement ID' },
  { key: 'driverName', header: 'Driver' },
  { key: 'voidReason', header: 'Void reason' },
  { key: 'voidedByEmail', header: 'Voided by' },
  { key: 'voidedAt', header: 'Voided at', format: formatDateTime },
  { key: 'replacementSettlementId', header: 'Replacement settlement ID' },
];
