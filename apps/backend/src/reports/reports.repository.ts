import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';
import type { PayableStatus, RemittanceStatus, SettlementStatus } from '../generated/prisma/client';

const SETTLEMENT_SUMMARY_INCLUDE = {
  driver: { select: { fullName: true } },
  vehicle: { select: { plateNumber: true } },
} satisfies Prisma.DriverSettlementInclude;

export type SettlementSummaryRecord = Prisma.DriverSettlementGetPayload<{
  include: typeof SETTLEMENT_SUMMARY_INCLUDE;
}>;

export interface SettlementSummaryFilter {
  driverId?: string;
  vehicleId?: string;
  from: Date;
  to: Date;
  status?: SettlementStatus;
  remittanceStatus?: RemittanceStatus;
  payableStatus?: PayableStatus;
}

const PENDING_SETTLEMENT_INCLUDE = {
  driver: { select: { fullName: true } },
} satisfies Prisma.DriverSettlementInclude;

export type PendingSettlementRecord = Prisma.DriverSettlementGetPayload<{
  include: typeof PENDING_SETTLEMENT_INCLUDE;
}>;

const VOID_SETTLEMENT_INCLUDE = {
  driver: { select: { fullName: true } },
  replacedBy: { select: { id: true } },
} satisfies Prisma.DriverSettlementInclude;

export type VoidSettlementRecord = Prisma.DriverSettlementGetPayload<{
  include: typeof VOID_SETTLEMENT_INCLUDE;
}>;

export interface VoidAuditFilter {
  driverId?: string;
  actor?: string;
  from: Date;
  to: Date;
}

const VEHICLE_PERFORMANCE_INCLUDE = {
  vehicle: { select: { plateNumber: true } },
} satisfies Prisma.DriverSettlementInclude;

export type VehiclePerformanceRecord = Prisma.DriverSettlementGetPayload<{
  include: typeof VEHICLE_PERFORMANCE_INCLUDE;
}>;

/**
 * Thin data-access layer wrapping Prisma queries for the `reports` domain.
 * Per docs/03-System-Architecture.md §3, services never call PrismaService
 * directly -- all Prisma access for this module goes through here. This
 * module never recomputes settlement financials itself -- it only reads
 * the already-computed `grossEarnings`/`totalExpenses`/`totalPayables`/
 * `totalRemittance`/`netBalance` fields the settlements module maintains.
 */
@Injectable()
export class ReportsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findSettlementsForSummary(filter: SettlementSummaryFilter): Promise<SettlementSummaryRecord[]> {
    return this.prisma.driverSettlement.findMany({
      where: {
        driverId: filter.driverId,
        vehicleId: filter.vehicleId,
        status: filter.status,
        remittanceStatus: filter.remittanceStatus,
        payableStatus: filter.payableStatus,
        periodStart: { lte: filter.to },
        periodEnd: { gte: filter.from },
      },
      include: SETTLEMENT_SUMMARY_INCLUDE,
      orderBy: { periodStart: 'asc' },
    });
  }

  findSubmittedSettlementsForDriver(driverId: string, from: Date, to: Date) {
    return this.prisma.driverSettlement.findMany({
      where: {
        driverId,
        status: 'SUBMITTED',
        periodStart: { lte: to },
        periodEnd: { gte: from },
      },
      orderBy: { periodStart: 'asc' },
    });
  }

  findPendingSettlements(
    driverId?: string,
    vehicleId?: string,
  ): Promise<PendingSettlementRecord[]> {
    return this.prisma.driverSettlement.findMany({
      where: {
        driverId,
        vehicleId,
        status: 'SUBMITTED',
        OR: [{ remittanceStatus: 'PENDING' }, { payableStatus: 'PENDING' }],
      },
      include: PENDING_SETTLEMENT_INCLUDE,
      orderBy: { submittedAt: 'asc' },
    });
  }

  async groupExpensesByCategory(filter: {
    categoryId?: string;
    driverId?: string;
    vehicleId?: string;
    from: Date;
    to: Date;
  }) {
    return this.prisma.settlementExpense.groupBy({
      by: ['categoryId'],
      where: {
        categoryId: filter.categoryId,
        settlement: {
          status: 'SUBMITTED',
          driverId: filter.driverId,
          vehicleId: filter.vehicleId,
          periodStart: { lte: filter.to },
          periodEnd: { gte: filter.from },
        },
      },
      _sum: { amount: true },
      _count: { _all: true },
    });
  }

  findCategoriesByIds(ids: string[]) {
    return this.prisma.category.findMany({ where: { id: { in: ids } } });
  }

  findSubmittedSettlementsForVehiclePerformance(
    vehicleId: string | undefined,
    from: Date,
    to: Date,
  ): Promise<VehiclePerformanceRecord[]> {
    return this.prisma.driverSettlement.findMany({
      where: {
        vehicleId,
        status: 'SUBMITTED',
        periodStart: { lte: to },
        periodEnd: { gte: from },
      },
      include: VEHICLE_PERFORMANCE_INCLUDE,
    });
  }

  findSubmittedSettlementsForTrend(from: Date, to: Date) {
    return this.prisma.driverSettlement.findMany({
      where: {
        status: 'SUBMITTED',
        periodStart: { gte: from, lte: to },
      },
      select: { periodStart: true, grossEarnings: true, totalExpenses: true },
      orderBy: { periodStart: 'asc' },
    });
  }

  findVoidSettlements(filter: VoidAuditFilter): Promise<VoidSettlementRecord[]> {
    return this.prisma.driverSettlement.findMany({
      where: {
        status: 'VOID',
        driverId: filter.driverId,
        voidedBy: filter.actor,
        voidedAt: { gte: filter.from, lte: filter.to },
      },
      include: VOID_SETTLEMENT_INCLUDE,
      orderBy: { voidedAt: 'asc' },
    });
  }
}
