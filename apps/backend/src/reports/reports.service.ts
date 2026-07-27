import { Injectable } from '@nestjs/common';
import { ReportsRepository } from './reports.repository';
import { UsersService } from '../users/users.service';
import type { PayableStatus, RemittanceStatus, SettlementStatus } from '../generated/prisma/client';
import type { SettlementSummaryQueryDto } from './dto/settlement-summary-query.dto';
import type { DriverStatementQueryDto } from './dto/driver-statement-query.dto';
import type { OutstandingBalancesQueryDto } from './dto/outstanding-balances-query.dto';
import type { ExpenseBreakdownQueryDto } from './dto/expense-breakdown-query.dto';
import type { VehiclePerformanceQueryDto } from './dto/vehicle-performance-query.dto';
import type { TrendGranularity } from './dto/trend-query.dto';
import type { VoidAuditQueryDto } from './dto/void-audit-query.dto';

/** Outstanding Balances' overdueOnly threshold. Not configurable — see reports.doc.md. */
const OVERDUE_THRESHOLD_DAYS = 7;

export interface SettlementSummaryRow {
  driverName: string;
  vehiclePlate: string;
  periodStart: Date;
  periodEnd: Date;
  grossEarnings: number;
  totalExpenses: number;
  totalPayables: number;
  totalRemittance: number;
  netBalance: number;
  status: SettlementStatus;
  remittanceStatus: RemittanceStatus;
  payableStatus: PayableStatus;
}

export interface DriverStatementRow {
  periodStart: Date;
  periodEnd: Date;
  grossEarnings: number;
  totalExpenses: number;
  totalPayables: number;
  totalRemittance: number;
  netBalance: number;
  cumulativeBalance: number;
}

export interface OutstandingBalanceRow {
  driverName: string;
  periodStart: Date;
  periodEnd: Date;
  pendingType: 'remittance' | 'payable';
  amountPending: number;
  daysPending: number;
}

export interface ExpenseBreakdownRow {
  categoryName: string;
  totalAmount: number;
  percentageOfTotal: number;
  entryCount: number;
}

export interface VehiclePerformanceRow {
  vehiclePlate: string;
  totalEarnings: number;
  totalExpenses: number;
  netContribution: number;
  settlementCount: number;
  distinctDriverCount: number;
}

export interface TrendRow {
  periodLabel: string;
  totalGrossEarnings: number;
  totalExpenses: number;
  netRevenue: number;
}

export interface VoidAuditRow {
  settlementId: string;
  driverName: string;
  voidReason: string | null;
  voidedByEmail: string | null;
  voidedAt: Date | null;
  replacementSettlementId: string | null;
}

function bucketKeyAndLabel(
  date: Date,
  granularity: TrendGranularity,
): { key: string; label: string } {
  if (granularity === 'monthly') {
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    return { key, label: key };
  }

  if (granularity === 'daily') {
    const key = date.toISOString().slice(0, 10);
    return { key, label: key };
  }

  // Weekly: bucket by the Monday (UTC) of that ISO week.
  const monday = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayOfWeek = monday.getUTCDay(); // 0 = Sunday
  const diffToMonday = (dayOfWeek + 6) % 7;
  monday.setUTCDate(monday.getUTCDate() - diffToMonday);
  const key = monday.toISOString().slice(0, 10);
  return { key, label: key };
}

/**
 * Query (ReportsRepository) -> Transform (this service, into typed rows) ->
 * Render (ReportExportService). This is the only layer allowed to know how
 * to query/shape each report's data — it never recomputes a settlement's
 * own financials, only reads and aggregates the fields the settlements
 * module already maintains (grossEarnings/totalExpenses/totalPayables/
 * totalRemittance/netBalance).
 */
@Injectable()
export class ReportsService {
  constructor(
    private readonly reportsRepository: ReportsRepository,
    private readonly usersService: UsersService,
  ) {}

  async getSettlementSummary(dto: SettlementSummaryQueryDto): Promise<SettlementSummaryRow[]> {
    const settlements = await this.reportsRepository.findSettlementsForSummary({
      driverId: dto.driverId,
      vehicleId: dto.vehicleId,
      from: new Date(dto.from),
      to: new Date(dto.to),
      status: dto.status,
      remittanceStatus: dto.remittanceStatus,
      payableStatus: dto.payableStatus,
    });

    return settlements.map((settlement) => ({
      driverName: settlement.driver.fullName,
      vehiclePlate: settlement.vehicle.plateNumber,
      periodStart: settlement.periodStart,
      periodEnd: settlement.periodEnd,
      grossEarnings: settlement.grossEarnings.toNumber(),
      totalExpenses: settlement.totalExpenses.toNumber(),
      totalPayables: settlement.totalPayables.toNumber(),
      totalRemittance: settlement.totalRemittance.toNumber(),
      netBalance: settlement.netBalance.toNumber(),
      status: settlement.status,
      remittanceStatus: settlement.remittanceStatus,
      payableStatus: settlement.payableStatus,
    }));
  }

  async getDriverStatement(dto: DriverStatementQueryDto): Promise<DriverStatementRow[]> {
    const settlements = await this.reportsRepository.findSubmittedSettlementsForDriver(
      dto.driverId,
      new Date(dto.from),
      new Date(dto.to),
    );

    let cumulativeBalance = 0;
    return settlements.map((settlement) => {
      const netBalance = settlement.netBalance.toNumber();
      cumulativeBalance += netBalance;
      return {
        periodStart: settlement.periodStart,
        periodEnd: settlement.periodEnd,
        grossEarnings: settlement.grossEarnings.toNumber(),
        totalExpenses: settlement.totalExpenses.toNumber(),
        totalPayables: settlement.totalPayables.toNumber(),
        totalRemittance: settlement.totalRemittance.toNumber(),
        netBalance,
        cumulativeBalance,
      };
    });
  }

  async getOutstandingBalances(dto: OutstandingBalancesQueryDto): Promise<OutstandingBalanceRow[]> {
    const settlements = await this.reportsRepository.findPendingSettlements(
      dto.driverId,
      dto.vehicleId,
    );
    const now = Date.now();
    const rows: OutstandingBalanceRow[] = [];

    for (const settlement of settlements) {
      const daysPending = settlement.submittedAt
        ? Math.floor((now - settlement.submittedAt.getTime()) / (1000 * 60 * 60 * 24))
        : 0;

      if (dto.overdueOnly && daysPending <= OVERDUE_THRESHOLD_DAYS) {
        continue;
      }

      if (settlement.remittanceStatus === 'PENDING') {
        rows.push({
          driverName: settlement.driver.fullName,
          periodStart: settlement.periodStart,
          periodEnd: settlement.periodEnd,
          pendingType: 'remittance',
          amountPending: settlement.totalRemittance.toNumber(),
          daysPending,
        });
      }

      if (settlement.payableStatus === 'PENDING') {
        rows.push({
          driverName: settlement.driver.fullName,
          periodStart: settlement.periodStart,
          periodEnd: settlement.periodEnd,
          pendingType: 'payable',
          amountPending: settlement.totalPayables.toNumber(),
          daysPending,
        });
      }
    }

    return rows;
  }

  async getExpenseBreakdown(dto: ExpenseBreakdownQueryDto): Promise<ExpenseBreakdownRow[]> {
    const grouped = await this.reportsRepository.groupExpensesByCategory({
      categoryId: dto.category,
      driverId: dto.driverId,
      vehicleId: dto.vehicleId,
      from: new Date(dto.from),
      to: new Date(dto.to),
    });

    const categories = await this.reportsRepository.findCategoriesByIds(
      grouped.map((group) => group.categoryId),
    );
    const categoryNameById = new Map(categories.map((category) => [category.id, category.name]));

    const grandTotal = grouped.reduce(
      (sum, group) => sum + (group._sum.amount?.toNumber() ?? 0),
      0,
    );

    return grouped
      .map((group) => {
        const totalAmount = group._sum.amount?.toNumber() ?? 0;
        return {
          categoryName: categoryNameById.get(group.categoryId) ?? 'Unknown',
          totalAmount,
          percentageOfTotal: grandTotal === 0 ? 0 : (totalAmount / grandTotal) * 100,
          entryCount: group._count._all,
        };
      })
      .sort((a, b) => b.totalAmount - a.totalAmount);
  }

  async getVehiclePerformance(dto: VehiclePerformanceQueryDto): Promise<VehiclePerformanceRow[]> {
    const settlements = await this.reportsRepository.findSubmittedSettlementsForVehiclePerformance(
      dto.vehicleId,
      new Date(dto.from),
      new Date(dto.to),
    );

    const byVehicle = new Map<
      string,
      {
        vehiclePlate: string;
        totalEarnings: number;
        totalExpenses: number;
        settlementCount: number;
        driverIds: Set<string>;
      }
    >();

    for (const settlement of settlements) {
      const entry = byVehicle.get(settlement.vehicleId) ?? {
        vehiclePlate: settlement.vehicle.plateNumber,
        totalEarnings: 0,
        totalExpenses: 0,
        settlementCount: 0,
        driverIds: new Set<string>(),
      };
      entry.totalEarnings += settlement.grossEarnings.toNumber();
      entry.totalExpenses += settlement.totalExpenses.toNumber();
      entry.settlementCount += 1;
      entry.driverIds.add(settlement.driverId);
      byVehicle.set(settlement.vehicleId, entry);
    }

    return Array.from(byVehicle.values()).map((vehicle) => ({
      vehiclePlate: vehicle.vehiclePlate,
      totalEarnings: vehicle.totalEarnings,
      totalExpenses: vehicle.totalExpenses,
      netContribution: vehicle.totalEarnings - vehicle.totalExpenses,
      settlementCount: vehicle.settlementCount,
      distinctDriverCount: vehicle.driverIds.size,
    }));
  }

  async getTrend(dto: {
    granularity: TrendGranularity;
    from: string;
    to: string;
  }): Promise<TrendRow[]> {
    const settlements = await this.reportsRepository.findSubmittedSettlementsForTrend(
      new Date(dto.from),
      new Date(dto.to),
    );

    const buckets = new Map<string, { label: string; earnings: number; expenses: number }>();

    for (const settlement of settlements) {
      const { key, label } = bucketKeyAndLabel(settlement.periodStart, dto.granularity);
      const bucket = buckets.get(key) ?? { label, earnings: 0, expenses: 0 };
      bucket.earnings += settlement.grossEarnings.toNumber();
      bucket.expenses += settlement.totalExpenses.toNumber();
      buckets.set(key, bucket);
    }

    return Array.from(buckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, bucket]) => ({
        periodLabel: bucket.label,
        totalGrossEarnings: bucket.earnings,
        totalExpenses: bucket.expenses,
        netRevenue: bucket.earnings - bucket.expenses,
      }));
  }

  async getVoidAudit(dto: VoidAuditQueryDto): Promise<VoidAuditRow[]> {
    const settlements = await this.reportsRepository.findVoidSettlements({
      driverId: dto.driverId,
      actor: dto.actor,
      from: new Date(dto.from),
      to: new Date(dto.to),
    });

    const hasActors = settlements.some((settlement) => settlement.voidedBy);
    const users = hasActors ? await this.usersService.findAll({}) : [];
    const emailById = new Map(users.map((user) => [user.id, user.email]));

    return settlements.map((settlement) => ({
      settlementId: settlement.id,
      driverName: settlement.driver.fullName,
      voidReason: settlement.voidReason,
      voidedByEmail: settlement.voidedBy
        ? (emailById.get(settlement.voidedBy) ?? settlement.voidedBy)
        : null,
      voidedAt: settlement.voidedAt,
      replacementSettlementId: settlement.replacedBy[0]?.id ?? null,
    }));
  }
}
