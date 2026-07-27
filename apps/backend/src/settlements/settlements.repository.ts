import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';
import type { DriverSettlement, PayeeType, SettlementStatus } from '../generated/prisma/client';

const ZERO = new Prisma.Decimal(0);

const SETTLEMENT_LIST_INCLUDE = {
  driver: { select: { id: true, fullName: true } },
  vehicle: { select: { id: true, plateNumber: true } },
} satisfies Prisma.DriverSettlementInclude;

const SETTLEMENT_DETAIL_INCLUDE = {
  ...SETTLEMENT_LIST_INCLUDE,
  earnings: { include: { category: true }, orderBy: { entryDate: 'asc' } },
  expenses: { include: { category: true }, orderBy: { entryDate: 'asc' } },
  payables: { include: { category: true }, orderBy: { entryDate: 'asc' } },
  remittances: { orderBy: { entryDate: 'asc' } },
  auditLogs: { orderBy: { createdAt: 'asc' } },
} satisfies Prisma.DriverSettlementInclude;

export type SettlementWithRelations = Prisma.DriverSettlementGetPayload<{
  include: typeof SETTLEMENT_LIST_INCLUDE;
}>;

export type SettlementDetail = Prisma.DriverSettlementGetPayload<{
  include: typeof SETTLEMENT_DETAIL_INCLUDE;
}>;

export interface FindSettlementsFilter {
  driverId?: string;
  vehicleId?: string;
  status?: SettlementStatus;
}

export interface CreateSettlementData {
  driverId: string;
  vehicleId: string;
  periodStart: Date;
  periodEnd: Date;
  notes?: string;
  createdBy: string;
  replacesSettlementId?: string;
}

export interface UpdateSettlementData {
  driverId?: string;
  vehicleId?: string;
  periodStart?: Date;
  periodEnd?: Date;
  notes?: string;
}

export interface CreateEarningData {
  categoryId: string;
  amount: number;
  description?: string;
  entryDate?: Date;
  tripCount?: number;
  createdBy: string;
}
export type UpdateEarningData = Partial<Omit<CreateEarningData, 'createdBy'>>;

export interface CreateExpenseData {
  categoryId: string;
  amount: number;
  description?: string;
  entryDate?: Date;
  createdBy: string;
}
export type UpdateExpenseData = Partial<Omit<CreateExpenseData, 'createdBy'>>;

export interface CreatePayableData {
  categoryId: string;
  amount: number;
  payeeType?: PayeeType;
  description?: string;
  entryDate?: Date;
  createdBy: string;
}
export type UpdatePayableData = Partial<Omit<CreatePayableData, 'createdBy'>>;

export interface CreateRemittanceData {
  amount: number;
  description?: string;
  entryDate?: Date;
  createdBy: string;
}
export type UpdateRemittanceData = Partial<Omit<CreateRemittanceData, 'createdBy'>>;

/**
 * Thin data-access layer wrapping Prisma queries for the `settlements`
 * domain. Per docs/03-System-Architecture.md §3, services never call
 * PrismaService directly -- all Prisma access for this module goes through
 * here.
 *
 * Deviation from that layering for one specific reason: `assertDraft` throws
 * `ForbiddenException` directly from this repository. The line-item lock is
 * required to be enforced "at the repository layer, not just the service
 * layer" (defense in depth against a service-layer bug), so every line-item
 * write method re-checks the parent settlement's status inside its own
 * transaction rather than trusting the caller already checked.
 */
@Injectable()
export class SettlementsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findMany(filter: FindSettlementsFilter): Promise<SettlementWithRelations[]> {
    return this.prisma.driverSettlement.findMany({
      where: {
        driverId: filter.driverId,
        vehicleId: filter.vehicleId,
        status: filter.status,
      },
      include: SETTLEMENT_LIST_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  findById(id: string): Promise<SettlementDetail | null> {
    return this.prisma.driverSettlement.findUnique({
      where: { id },
      include: SETTLEMENT_DETAIL_INCLUDE,
    });
  }

  findOverlapping(
    driverId: string,
    periodStart: Date,
    periodEnd: Date,
    excludeId?: string,
  ): Promise<DriverSettlement | null> {
    return this.prisma.driverSettlement.findFirst({
      where: {
        driverId,
        status: { not: 'VOID' },
        periodStart: { lte: periodEnd },
        periodEnd: { gte: periodStart },
        ...(excludeId && { id: { not: excludeId } }),
      },
    });
  }

  create(data: CreateSettlementData): Promise<DriverSettlement> {
    return this.prisma.driverSettlement.create({ data });
  }

  async updateHeader(id: string, data: UpdateSettlementData): Promise<DriverSettlement> {
    return this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, id);
      return tx.driverSettlement.update({ where: { id }, data });
    });
  }

  // --- Earnings -------------------------------------------------------------

  async createEarning(settlementId: string, data: CreateEarningData) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, settlementId);
      const earning = await tx.settlementEarning.create({ data: { ...data, settlementId } });
      await this.recompute(tx, settlementId);
      return earning;
    });
  }

  async updateEarning(settlementId: string, earningId: string, data: UpdateEarningData) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, settlementId);
      const earning = await tx.settlementEarning.update({ where: { id: earningId }, data });
      await this.recompute(tx, settlementId);
      return earning;
    });
  }

  async deleteEarning(settlementId: string, earningId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, settlementId);
      await tx.settlementEarning.delete({ where: { id: earningId } });
      await this.recompute(tx, settlementId);
    });
  }

  // --- Expenses ---------------------------------------------------------------

  async createExpense(settlementId: string, data: CreateExpenseData) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, settlementId);
      const expense = await tx.settlementExpense.create({ data: { ...data, settlementId } });
      await this.recompute(tx, settlementId);
      return expense;
    });
  }

  async updateExpense(settlementId: string, expenseId: string, data: UpdateExpenseData) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, settlementId);
      const expense = await tx.settlementExpense.update({ where: { id: expenseId }, data });
      await this.recompute(tx, settlementId);
      return expense;
    });
  }

  async deleteExpense(settlementId: string, expenseId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, settlementId);
      await tx.settlementExpense.delete({ where: { id: expenseId } });
      await this.recompute(tx, settlementId);
    });
  }

  // --- Payables ---------------------------------------------------------------

  async createPayable(settlementId: string, data: CreatePayableData) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, settlementId);
      const payable = await tx.settlementPayable.create({ data: { ...data, settlementId } });
      await this.recompute(tx, settlementId);
      return payable;
    });
  }

  async updatePayable(settlementId: string, payableId: string, data: UpdatePayableData) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, settlementId);
      const payable = await tx.settlementPayable.update({ where: { id: payableId }, data });
      await this.recompute(tx, settlementId);
      return payable;
    });
  }

  async deletePayable(settlementId: string, payableId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, settlementId);
      await tx.settlementPayable.delete({ where: { id: payableId } });
      await this.recompute(tx, settlementId);
    });
  }

  // --- Remittances --------------------------------------------------------------

  async createRemittance(settlementId: string, data: CreateRemittanceData) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, settlementId);
      const remittance = await tx.settlementRemittance.create({ data: { ...data, settlementId } });
      await this.recompute(tx, settlementId);
      return remittance;
    });
  }

  async updateRemittance(settlementId: string, remittanceId: string, data: UpdateRemittanceData) {
    return this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, settlementId);
      const remittance = await tx.settlementRemittance.update({
        where: { id: remittanceId },
        data,
      });
      await this.recompute(tx, settlementId);
      return remittance;
    });
  }

  async deleteRemittance(settlementId: string, remittanceId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await this.assertDraft(tx, settlementId);
      await tx.settlementRemittance.delete({ where: { id: remittanceId } });
      await this.recompute(tx, settlementId);
    });
  }

  // --- Lifecycle ------------------------------------------------------------

  async submit(id: string, actorId: string): Promise<DriverSettlement> {
    return this.prisma.$transaction(async (tx) => {
      const settlement = await tx.driverSettlement.update({
        where: { id },
        data: { status: 'SUBMITTED', submittedAt: new Date(), submittedBy: actorId },
      });
      await tx.auditLog.create({
        data: {
          settlementId: id,
          action: 'SUBMIT',
          previousStatus: 'DRAFT',
          newStatus: 'SUBMITTED',
          actorId,
        },
      });
      return settlement;
    });
  }

  async collect(id: string, actorId: string): Promise<DriverSettlement> {
    return this.prisma.$transaction(async (tx) => {
      const settlement = await tx.driverSettlement.update({
        where: { id },
        data: {
          remittanceStatus: 'COLLECTED',
          remittanceCollectedAt: new Date(),
          remittanceCollectedBy: actorId,
        },
      });
      await tx.auditLog.create({
        data: {
          settlementId: id,
          action: 'COLLECT',
          previousStatus: 'PENDING',
          newStatus: 'COLLECTED',
          actorId,
        },
      });
      return settlement;
    });
  }

  async pay(id: string, actorId: string): Promise<DriverSettlement> {
    return this.prisma.$transaction(async (tx) => {
      const settlement = await tx.driverSettlement.update({
        where: { id },
        data: {
          payableStatus: 'PAID',
          payablePaidAt: new Date(),
          payablePaidBy: actorId,
        },
      });
      await tx.auditLog.create({
        data: {
          settlementId: id,
          action: 'PAY',
          previousStatus: 'PENDING',
          newStatus: 'PAID',
          actorId,
        },
      });
      return settlement;
    });
  }

  async void(
    id: string,
    actorId: string,
    voidReason: string,
    previousStatus: SettlementStatus,
  ): Promise<DriverSettlement> {
    return this.prisma.$transaction(async (tx) => {
      const settlement = await tx.driverSettlement.update({
        where: { id },
        data: { status: 'VOID', voidReason, voidedAt: new Date(), voidedBy: actorId },
      });
      await tx.auditLog.create({
        data: {
          settlementId: id,
          action: 'VOID',
          previousStatus,
          newStatus: 'VOID',
          actorId,
        },
      });
      return settlement;
    });
  }

  // --- Internal ---------------------------------------------------------------

  private async assertDraft(tx: Prisma.TransactionClient, settlementId: string): Promise<void> {
    const settlement = await tx.driverSettlement.findUnique({
      where: { id: settlementId },
      select: { status: true },
    });

    if (!settlement || settlement.status !== 'DRAFT') {
      throw new ForbiddenException(
        'This settlement is locked — only draft settlements can be edited',
      );
    }
  }

  private async recompute(tx: Prisma.TransactionClient, settlementId: string): Promise<void> {
    const [earnings, expenses, payables, remittances] = await Promise.all([
      tx.settlementEarning.aggregate({ where: { settlementId }, _sum: { amount: true } }),
      tx.settlementExpense.aggregate({ where: { settlementId }, _sum: { amount: true } }),
      tx.settlementPayable.aggregate({ where: { settlementId }, _sum: { amount: true } }),
      tx.settlementRemittance.aggregate({ where: { settlementId }, _sum: { amount: true } }),
    ]);

    const grossEarnings = earnings._sum.amount ?? ZERO;
    const totalExpenses = expenses._sum.amount ?? ZERO;
    const totalPayables = payables._sum.amount ?? ZERO;
    const totalRemittance = remittances._sum.amount ?? ZERO;
    const netBalance = grossEarnings
      .minus(totalExpenses)
      .minus(totalPayables)
      .minus(totalRemittance);

    await tx.driverSettlement.update({
      where: { id: settlementId },
      data: { grossEarnings, totalExpenses, totalPayables, totalRemittance, netBalance },
    });
  }
}
