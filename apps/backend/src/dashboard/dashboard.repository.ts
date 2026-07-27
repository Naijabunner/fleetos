import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';

const SETTLEMENT_RANGE_SELECT = {
  driverId: true,
  status: true,
  grossEarnings: true,
  totalExpenses: true,
  totalPayables: true,
  totalRemittance: true,
} satisfies Prisma.DriverSettlementSelect;

export type SettlementRangeRecord = Prisma.DriverSettlementGetPayload<{
  select: typeof SETTLEMENT_RANGE_SELECT;
}>;

const ATTENTION_ITEM_INCLUDE = {
  driver: { select: { fullName: true } },
} satisfies Prisma.DriverSettlementInclude;

export type AttentionItemRecord = Prisma.DriverSettlementGetPayload<{
  include: typeof ATTENTION_ITEM_INCLUDE;
}>;

const ATTENTION_LIST_LIMIT = 10;

/**
 * Thin data-access layer wrapping Prisma queries for the `dashboard` domain.
 * Per docs/03-System-Architecture.md §3, services never call PrismaService
 * directly -- all Prisma access for this module goes through here. Reads
 * only -- this module never recomputes settlement financials itself, only
 * aggregates fields the `settlements` module already maintains.
 */
@Injectable()
export class DashboardRepository {
  constructor(private readonly prisma: PrismaService) {}

  findSettlementsInRange(from: Date, to: Date): Promise<SettlementRangeRecord[]> {
    return this.prisma.driverSettlement.findMany({
      where: {
        periodStart: { lte: to },
        periodEnd: { gte: from },
      },
      select: SETTLEMENT_RANGE_SELECT,
    });
  }

  findActiveDriverIds(driverIds: string[]): Promise<{ id: string }[]> {
    return this.prisma.driver.findMany({
      where: { id: { in: driverIds }, status: 'ACTIVE' },
      select: { id: true },
    });
  }

  findAttentionItems(): Promise<AttentionItemRecord[]> {
    return this.prisma.driverSettlement.findMany({
      where: {
        status: 'SUBMITTED',
        OR: [{ remittanceStatus: 'PENDING' }, { payableStatus: 'PENDING' }],
      },
      include: ATTENTION_ITEM_INCLUDE,
      orderBy: { submittedAt: 'asc' },
      take: ATTENTION_LIST_LIMIT,
    });
  }

  countAllSettlements(): Promise<number> {
    return this.prisma.driverSettlement.count();
  }
}
