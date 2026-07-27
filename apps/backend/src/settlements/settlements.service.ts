import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SettlementsRepository } from './settlements.repository';
import type { SettlementDetail, SettlementWithRelations } from './settlements.repository';
import { DriversService } from '../drivers/drivers.service';
import { VehiclesService } from '../vehicles/vehicles.service';
import { CategoriesService } from '../categories/categories.service';
import { CategoryType } from '../generated/prisma/client';
import type { DriverSettlement } from '../generated/prisma/client';
import type { CreateSettlementDto } from './dto/create-settlement.dto';
import type { UpdateSettlementDto } from './dto/update-settlement.dto';
import type { QuerySettlementsDto } from './dto/query-settlements.dto';
import type { VoidSettlementDto } from './dto/void-settlement.dto';
import type { CreateEarningDto } from './dto/create-earning.dto';
import type { UpdateEarningDto } from './dto/update-earning.dto';
import type { CreateExpenseDto } from './dto/create-expense.dto';
import type { UpdateExpenseDto } from './dto/update-expense.dto';
import type { CreatePayableDto } from './dto/create-payable.dto';
import type { UpdatePayableDto } from './dto/update-payable.dto';
import type { CreateRemittanceDto } from './dto/create-remittance.dto';
import type { UpdateRemittanceDto } from './dto/update-remittance.dto';

export type SettlementSummary = SettlementWithRelations & { isCompleted: boolean };
export type SettlementDetailWithComputed = SettlementDetail & { isCompleted: boolean };

function isCompleted(settlement: { remittanceStatus: string; payableStatus: string }): boolean {
  return settlement.remittanceStatus === 'COLLECTED' && settlement.payableStatus === 'PAID';
}

function withComputed<T extends { remittanceStatus: string; payableStatus: string }>(
  settlement: T,
): T & { isCompleted: boolean } {
  return { ...settlement, isCompleted: isCompleted(settlement) };
}

/**
 * The settlement lifecycle state machine (draft -> submitted ->
 * collected/paid -> completed, void from any pre-completion state) lives
 * entirely in this service. See docs/01-PRD.md §5.3 and the business rules
 * this module was built against.
 */
@Injectable()
export class SettlementsService {
  constructor(
    private readonly settlementsRepository: SettlementsRepository,
    private readonly driversService: DriversService,
    private readonly vehiclesService: VehiclesService,
    private readonly categoriesService: CategoriesService,
  ) {}

  async findAll(query: QuerySettlementsDto): Promise<SettlementSummary[]> {
    const settlements = await this.settlementsRepository.findMany(query);
    return settlements.map(withComputed);
  }

  async findOne(id: string): Promise<SettlementDetailWithComputed> {
    const settlement = await this.getRawOrThrow(id);
    return withComputed(settlement);
  }

  async create(dto: CreateSettlementDto, actorId: string): Promise<DriverSettlement> {
    const periodStart = new Date(dto.periodStart);
    const periodEnd = new Date(dto.periodEnd);
    this.assertValidPeriod(periodStart, periodEnd);

    await this.driversService.findOne(dto.driverId);
    await this.vehiclesService.findOne(dto.vehicleId);
    await this.assertNoOverlap(dto.driverId, periodStart, periodEnd);

    if (dto.replacesSettlementId) {
      const replaced = await this.getRawOrThrow(dto.replacesSettlementId);
      if (replaced.status !== 'VOID') {
        throw new BadRequestException('replacesSettlementId must point to a voided settlement');
      }
    }

    return this.settlementsRepository.create({
      driverId: dto.driverId,
      vehicleId: dto.vehicleId,
      periodStart,
      periodEnd,
      notes: dto.notes,
      createdBy: actorId,
      replacesSettlementId: dto.replacesSettlementId,
    });
  }

  async update(id: string, dto: UpdateSettlementDto): Promise<DriverSettlement> {
    const settlement = await this.getRawOrThrow(id);
    this.assertDraft(settlement);

    const periodStart = dto.periodStart ? new Date(dto.periodStart) : settlement.periodStart;
    const periodEnd = dto.periodEnd ? new Date(dto.periodEnd) : settlement.periodEnd;
    const driverId = dto.driverId ?? settlement.driverId;
    this.assertValidPeriod(periodStart, periodEnd);

    if (dto.driverId) {
      await this.driversService.findOne(dto.driverId);
    }
    if (dto.vehicleId) {
      await this.vehiclesService.findOne(dto.vehicleId);
    }
    if (dto.driverId || dto.periodStart || dto.periodEnd) {
      await this.assertNoOverlap(driverId, periodStart, periodEnd, id);
    }

    return this.settlementsRepository.updateHeader(id, {
      driverId: dto.driverId,
      vehicleId: dto.vehicleId,
      periodStart: dto.periodStart ? periodStart : undefined,
      periodEnd: dto.periodEnd ? periodEnd : undefined,
      notes: dto.notes,
    });
  }

  // --- Earnings ---------------------------------------------------------------

  async createEarning(settlementId: string, dto: CreateEarningDto, actorId: string) {
    await this.assertEditable(settlementId);
    await this.assertCategoryType(dto.categoryId, CategoryType.EARNING);

    return this.settlementsRepository.createEarning(settlementId, {
      categoryId: dto.categoryId,
      amount: dto.amount,
      description: dto.description,
      entryDate: dto.entryDate ? new Date(dto.entryDate) : undefined,
      tripCount: dto.tripCount,
      createdBy: actorId,
    });
  }

  async updateEarning(settlementId: string, earningId: string, dto: UpdateEarningDto) {
    await this.assertEditable(settlementId);
    if (dto.categoryId) {
      await this.assertCategoryType(dto.categoryId, CategoryType.EARNING);
    }

    return this.settlementsRepository.updateEarning(settlementId, earningId, {
      categoryId: dto.categoryId,
      amount: dto.amount,
      description: dto.description,
      entryDate: dto.entryDate ? new Date(dto.entryDate) : undefined,
      tripCount: dto.tripCount,
    });
  }

  async deleteEarning(settlementId: string, earningId: string): Promise<void> {
    await this.assertEditable(settlementId);
    await this.settlementsRepository.deleteEarning(settlementId, earningId);
  }

  // --- Expenses -----------------------------------------------------------------

  async createExpense(settlementId: string, dto: CreateExpenseDto, actorId: string) {
    await this.assertEditable(settlementId);
    await this.assertCategoryType(dto.categoryId, CategoryType.EXPENSE);

    return this.settlementsRepository.createExpense(settlementId, {
      categoryId: dto.categoryId,
      amount: dto.amount,
      description: dto.description,
      entryDate: dto.entryDate ? new Date(dto.entryDate) : undefined,
      createdBy: actorId,
    });
  }

  async updateExpense(settlementId: string, expenseId: string, dto: UpdateExpenseDto) {
    await this.assertEditable(settlementId);
    if (dto.categoryId) {
      await this.assertCategoryType(dto.categoryId, CategoryType.EXPENSE);
    }

    return this.settlementsRepository.updateExpense(settlementId, expenseId, {
      categoryId: dto.categoryId,
      amount: dto.amount,
      description: dto.description,
      entryDate: dto.entryDate ? new Date(dto.entryDate) : undefined,
    });
  }

  async deleteExpense(settlementId: string, expenseId: string): Promise<void> {
    await this.assertEditable(settlementId);
    await this.settlementsRepository.deleteExpense(settlementId, expenseId);
  }

  // --- Payables -----------------------------------------------------------------

  async createPayable(settlementId: string, dto: CreatePayableDto, actorId: string) {
    await this.assertEditable(settlementId);
    await this.assertCategoryType(dto.categoryId, CategoryType.PAYABLE);

    return this.settlementsRepository.createPayable(settlementId, {
      categoryId: dto.categoryId,
      amount: dto.amount,
      payeeType: dto.payeeType,
      description: dto.description,
      entryDate: dto.entryDate ? new Date(dto.entryDate) : undefined,
      createdBy: actorId,
    });
  }

  async updatePayable(settlementId: string, payableId: string, dto: UpdatePayableDto) {
    await this.assertEditable(settlementId);
    if (dto.categoryId) {
      await this.assertCategoryType(dto.categoryId, CategoryType.PAYABLE);
    }

    return this.settlementsRepository.updatePayable(settlementId, payableId, {
      categoryId: dto.categoryId,
      amount: dto.amount,
      payeeType: dto.payeeType,
      description: dto.description,
      entryDate: dto.entryDate ? new Date(dto.entryDate) : undefined,
    });
  }

  async deletePayable(settlementId: string, payableId: string): Promise<void> {
    await this.assertEditable(settlementId);
    await this.settlementsRepository.deletePayable(settlementId, payableId);
  }

  // --- Remittances --------------------------------------------------------------

  async createRemittance(settlementId: string, dto: CreateRemittanceDto, actorId: string) {
    await this.assertEditable(settlementId);

    return this.settlementsRepository.createRemittance(settlementId, {
      amount: dto.amount,
      description: dto.description,
      entryDate: dto.entryDate ? new Date(dto.entryDate) : undefined,
      createdBy: actorId,
    });
  }

  async updateRemittance(settlementId: string, remittanceId: string, dto: UpdateRemittanceDto) {
    await this.assertEditable(settlementId);

    return this.settlementsRepository.updateRemittance(settlementId, remittanceId, {
      amount: dto.amount,
      description: dto.description,
      entryDate: dto.entryDate ? new Date(dto.entryDate) : undefined,
    });
  }

  async deleteRemittance(settlementId: string, remittanceId: string): Promise<void> {
    await this.assertEditable(settlementId);
    await this.settlementsRepository.deleteRemittance(settlementId, remittanceId);
  }

  // --- Lifecycle ------------------------------------------------------------

  async submit(id: string, actorId: string): Promise<DriverSettlement> {
    const settlement = await this.getRawOrThrow(id);
    if (settlement.status !== 'DRAFT') {
      throw new ForbiddenException('Only draft settlements can be submitted');
    }
    return this.settlementsRepository.submit(id, actorId);
  }

  async collect(id: string, actorId: string): Promise<DriverSettlement> {
    const settlement = await this.getRawOrThrow(id);
    if (settlement.status !== 'SUBMITTED') {
      throw new ForbiddenException('Only submitted settlements can have remittance collected');
    }
    if (settlement.remittanceStatus === 'COLLECTED') {
      throw new ConflictException('Remittance has already been collected');
    }
    return this.settlementsRepository.collect(id, actorId);
  }

  async pay(id: string, actorId: string): Promise<DriverSettlement> {
    const settlement = await this.getRawOrThrow(id);
    if (settlement.status !== 'SUBMITTED') {
      throw new ForbiddenException('Only submitted settlements can have payables paid');
    }
    if (settlement.payableStatus === 'PAID') {
      throw new ConflictException('Payables have already been paid');
    }
    return this.settlementsRepository.pay(id, actorId);
  }

  async void(id: string, dto: VoidSettlementDto, actorId: string): Promise<DriverSettlement> {
    const settlement = await this.getRawOrThrow(id);
    if (settlement.status === 'VOID') {
      throw new ConflictException('This settlement is already void');
    }
    if (isCompleted(settlement)) {
      throw new ForbiddenException('A completed settlement cannot be voided');
    }
    return this.settlementsRepository.void(id, actorId, dto.voidReason, settlement.status);
  }

  // --- Internal ---------------------------------------------------------------

  private async getRawOrThrow(id: string): Promise<SettlementDetail> {
    const settlement = await this.settlementsRepository.findById(id);
    if (!settlement) {
      throw new NotFoundException('Settlement not found');
    }
    return settlement;
  }

  private assertDraft(settlement: { status: string }): void {
    if (settlement.status !== 'DRAFT') {
      throw new ForbiddenException('Only draft settlements can be edited');
    }
  }

  private async assertEditable(settlementId: string): Promise<void> {
    const settlement = await this.getRawOrThrow(settlementId);
    this.assertDraft(settlement);
  }

  private assertValidPeriod(periodStart: Date, periodEnd: Date): void {
    if (periodStart > periodEnd) {
      throw new BadRequestException('periodStart must be before or equal to periodEnd');
    }
  }

  private async assertNoOverlap(
    driverId: string,
    periodStart: Date,
    periodEnd: Date,
    excludeId?: string,
  ): Promise<void> {
    const overlapping = await this.settlementsRepository.findOverlapping(
      driverId,
      periodStart,
      periodEnd,
      excludeId,
    );
    if (overlapping) {
      throw new ConflictException(
        'This driver already has a settlement covering an overlapping period',
      );
    }
  }

  private async assertCategoryType(categoryId: string, expectedType: CategoryType): Promise<void> {
    const category = await this.categoriesService.findOne(categoryId);
    if (category.type !== expectedType) {
      throw new BadRequestException(
        `Category type mismatch: expected a ${expectedType} category, got ${category.type}`,
      );
    }
  }
}
