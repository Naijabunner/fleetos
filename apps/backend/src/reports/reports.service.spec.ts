import { ReportsService } from './reports.service';
import { ReportsRepository } from './reports.repository';
import { UsersService } from '../users/users.service';
import { Prisma } from '../generated/prisma/client';

function decimal(value: number) {
  return new Prisma.Decimal(value);
}

function buildRepository(overrides: Partial<ReportsRepository> = {}): ReportsRepository {
  return {
    findSettlementsForSummary: jest.fn(),
    findSubmittedSettlementsForDriver: jest.fn(),
    findPendingSettlements: jest.fn(),
    groupExpensesByCategory: jest.fn(),
    findCategoriesByIds: jest.fn(),
    findSubmittedSettlementsForVehiclePerformance: jest.fn(),
    findSubmittedSettlementsForTrend: jest.fn(),
    findVoidSettlements: jest.fn(),
    ...overrides,
  } as unknown as ReportsRepository;
}

function buildUsersService(overrides: Partial<UsersService> = {}): UsersService {
  return {
    findAll: jest.fn().mockResolvedValue([]),
    ...overrides,
  } as unknown as UsersService;
}

describe('ReportsService', () => {
  describe('getSettlementSummary', () => {
    it('maps settlement records to rows with Decimal fields converted to numbers', async () => {
      const repository = buildRepository({
        findSettlementsForSummary: jest.fn().mockResolvedValue([
          {
            driver: { fullName: 'Kimmy Lee' },
            vehicle: { plateNumber: 'TRK-102' },
            periodStart: new Date('2026-07-01'),
            periodEnd: new Date('2026-07-07'),
            grossEarnings: decimal(1000),
            totalExpenses: decimal(150.5),
            totalPayables: decimal(200),
            totalRemittance: decimal(300),
            netBalance: decimal(349.5),
            status: 'SUBMITTED',
            remittanceStatus: 'COLLECTED',
            payableStatus: 'PAID',
          },
        ]),
      });
      const service = new ReportsService(repository, buildUsersService());

      const rows = await service.getSettlementSummary({
        from: '2026-07-01',
        to: '2026-07-31',
        format: 'csv',
      } as never);

      expect(rows).toEqual([
        {
          driverName: 'Kimmy Lee',
          vehiclePlate: 'TRK-102',
          periodStart: new Date('2026-07-01'),
          periodEnd: new Date('2026-07-07'),
          grossEarnings: 1000,
          totalExpenses: 150.5,
          totalPayables: 200,
          totalRemittance: 300,
          netBalance: 349.5,
          status: 'SUBMITTED',
          remittanceStatus: 'COLLECTED',
          payableStatus: 'PAID',
        },
      ]);
    });
  });

  describe('getDriverStatement', () => {
    it('computes a running cumulative balance in period order, not just the latest value', async () => {
      const repository = buildRepository({
        findSubmittedSettlementsForDriver: jest.fn().mockResolvedValue([
          {
            periodStart: new Date('2026-07-01'),
            periodEnd: new Date('2026-07-07'),
            grossEarnings: decimal(1000),
            totalExpenses: decimal(0),
            totalPayables: decimal(0),
            totalRemittance: decimal(0),
            netBalance: decimal(1000),
          },
          {
            periodStart: new Date('2026-07-08'),
            periodEnd: new Date('2026-07-14'),
            grossEarnings: decimal(500),
            totalExpenses: decimal(0),
            totalPayables: decimal(0),
            totalRemittance: decimal(700),
            netBalance: decimal(-200),
          },
          {
            periodStart: new Date('2026-07-15'),
            periodEnd: new Date('2026-07-21'),
            grossEarnings: decimal(300),
            totalExpenses: decimal(0),
            totalPayables: decimal(0),
            totalRemittance: decimal(0),
            netBalance: decimal(300),
          },
        ]),
      });
      const service = new ReportsService(repository, buildUsersService());

      const rows = await service.getDriverStatement({
        driverId: 'driver-1',
        from: '2026-07-01',
        to: '2026-07-31',
        format: 'csv',
      } as never);

      expect(rows.map((row) => row.cumulativeBalance)).toEqual([1000, 800, 1100]);
      // Per-row netBalance is untouched by the running total.
      expect(rows.map((row) => row.netBalance)).toEqual([1000, -200, 300]);
    });

    it('returns an empty running balance for a driver with no settlements', async () => {
      const repository = buildRepository({
        findSubmittedSettlementsForDriver: jest.fn().mockResolvedValue([]),
      });
      const service = new ReportsService(repository, buildUsersService());

      const rows = await service.getDriverStatement({
        driverId: 'driver-1',
        from: '2026-07-01',
        to: '2026-07-31',
        format: 'csv',
      } as never);

      expect(rows).toEqual([]);
    });
  });

  describe('getOutstandingBalances', () => {
    const baseSettlement = {
      driver: { fullName: 'Kimmy Lee' },
      periodStart: new Date('2026-07-01'),
      periodEnd: new Date('2026-07-07'),
      totalRemittance: decimal(300),
      totalPayables: decimal(200),
    };

    it('produces one row per pending leg — two rows when both legs are pending', async () => {
      const repository = buildRepository({
        findPendingSettlements: jest.fn().mockResolvedValue([
          {
            ...baseSettlement,
            remittanceStatus: 'PENDING',
            payableStatus: 'PENDING',
            submittedAt: new Date(),
          },
        ]),
      });
      const service = new ReportsService(repository, buildUsersService());

      const rows = await service.getOutstandingBalances({ format: 'csv' } as never);

      expect(rows).toHaveLength(2);
      expect(rows.map((row) => row.pendingType).sort()).toEqual(['payable', 'remittance']);
    });

    it('produces exactly one row when only one leg is pending', async () => {
      const repository = buildRepository({
        findPendingSettlements: jest.fn().mockResolvedValue([
          {
            ...baseSettlement,
            remittanceStatus: 'COLLECTED',
            payableStatus: 'PENDING',
            submittedAt: new Date(),
          },
        ]),
      });
      const service = new ReportsService(repository, buildUsersService());

      const rows = await service.getOutstandingBalances({ format: 'csv' } as never);

      expect(rows).toHaveLength(1);
      expect(rows[0]?.pendingType).toBe('payable');
      expect(rows[0]?.amountPending).toBe(200);
    });

    it('excludes legs at or under the 7-day threshold when overdueOnly is set', async () => {
      const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000);
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
      const repository = buildRepository({
        findPendingSettlements: jest.fn().mockResolvedValue([
          {
            ...baseSettlement,
            remittanceStatus: 'PENDING',
            payableStatus: 'PAID',
            submittedAt: eightDaysAgo,
          },
          {
            ...baseSettlement,
            remittanceStatus: 'PENDING',
            payableStatus: 'PAID',
            submittedAt: threeDaysAgo,
          },
        ]),
      });
      const service = new ReportsService(repository, buildUsersService());

      const rows = await service.getOutstandingBalances({
        overdueOnly: true,
        format: 'csv',
      } as never);

      expect(rows).toHaveLength(1);
      expect(rows[0]?.daysPending).toBeGreaterThan(7);
    });
  });

  describe('getExpenseBreakdown', () => {
    it('computes percentage of total per category and sorts descending by amount', async () => {
      const repository = buildRepository({
        groupExpensesByCategory: jest.fn().mockResolvedValue([
          { categoryId: 'cat-fuel', _sum: { amount: decimal(300) }, _count: { _all: 3 } },
          { categoryId: 'cat-maintenance', _sum: { amount: decimal(100) }, _count: { _all: 1 } },
        ]),
        findCategoriesByIds: jest.fn().mockResolvedValue([
          { id: 'cat-fuel', name: 'Fuel' },
          { id: 'cat-maintenance', name: 'Maintenance' },
        ]),
      });
      const service = new ReportsService(repository, buildUsersService());

      const rows = await service.getExpenseBreakdown({
        from: '2026-07-01',
        to: '2026-07-31',
        format: 'csv',
      } as never);

      expect(rows).toEqual([
        { categoryName: 'Fuel', totalAmount: 300, percentageOfTotal: 75, entryCount: 3 },
        { categoryName: 'Maintenance', totalAmount: 100, percentageOfTotal: 25, entryCount: 1 },
      ]);
    });
  });

  describe('getVehiclePerformance', () => {
    it('aggregates per vehicle and counts distinct drivers, excluding payables/remittance', async () => {
      const repository = buildRepository({
        findSubmittedSettlementsForVehiclePerformance: jest.fn().mockResolvedValue([
          {
            vehicleId: 'veh-1',
            driverId: 'drv-1',
            vehicle: { plateNumber: 'TRK-102' },
            grossEarnings: decimal(1000),
            totalExpenses: decimal(200),
          },
          {
            vehicleId: 'veh-1',
            driverId: 'drv-2',
            vehicle: { plateNumber: 'TRK-102' },
            grossEarnings: decimal(500),
            totalExpenses: decimal(100),
          },
        ]),
      });
      const service = new ReportsService(repository, buildUsersService());

      const rows = await service.getVehiclePerformance({
        from: '2026-07-01',
        to: '2026-07-31',
        format: 'csv',
      } as never);

      expect(rows).toEqual([
        {
          vehiclePlate: 'TRK-102',
          totalEarnings: 1500,
          totalExpenses: 300,
          netContribution: 1200,
          settlementCount: 2,
          distinctDriverCount: 2,
        },
      ]);
    });
  });

  describe('getTrend', () => {
    it('buckets by month and sums earnings/expenses per bucket', async () => {
      const repository = buildRepository({
        findSubmittedSettlementsForTrend: jest.fn().mockResolvedValue([
          {
            periodStart: new Date('2026-07-02'),
            grossEarnings: decimal(1000),
            totalExpenses: decimal(200),
          },
          {
            periodStart: new Date('2026-07-20'),
            grossEarnings: decimal(500),
            totalExpenses: decimal(100),
          },
          {
            periodStart: new Date('2026-08-05'),
            grossEarnings: decimal(300),
            totalExpenses: decimal(50),
          },
        ]),
      });
      const service = new ReportsService(repository, buildUsersService());

      const rows = await service.getTrend({
        granularity: 'monthly',
        from: '2026-07-01',
        to: '2026-08-31',
        format: 'csv',
      } as never);

      expect(rows).toEqual([
        { periodLabel: '2026-07', totalGrossEarnings: 1500, totalExpenses: 300, netRevenue: 1200 },
        { periodLabel: '2026-08', totalGrossEarnings: 300, totalExpenses: 50, netRevenue: 250 },
      ]);
    });

    it('buckets by day when granularity is daily', async () => {
      const repository = buildRepository({
        findSubmittedSettlementsForTrend: jest.fn().mockResolvedValue([
          {
            periodStart: new Date('2026-07-02'),
            grossEarnings: decimal(1000),
            totalExpenses: decimal(200),
          },
          {
            periodStart: new Date('2026-07-02'),
            grossEarnings: decimal(500),
            totalExpenses: decimal(100),
          },
          {
            periodStart: new Date('2026-07-03'),
            grossEarnings: decimal(300),
            totalExpenses: decimal(50),
          },
        ]),
      });
      const service = new ReportsService(repository, buildUsersService());

      const rows = await service.getTrend({
        granularity: 'daily',
        from: '2026-07-01',
        to: '2026-07-07',
        format: 'csv',
      } as never);

      expect(rows).toEqual([
        {
          periodLabel: '2026-07-02',
          totalGrossEarnings: 1500,
          totalExpenses: 300,
          netRevenue: 1200,
        },
        { periodLabel: '2026-07-03', totalGrossEarnings: 300, totalExpenses: 50, netRevenue: 250 },
      ]);
    });
  });

  describe('getVoidAudit', () => {
    it('resolves the voiding actor to an email and the replacement settlement id', async () => {
      const repository = buildRepository({
        findVoidSettlements: jest.fn().mockResolvedValue([
          {
            id: 'settlement-1',
            driver: { fullName: 'Kimmy Lee' },
            voidReason: 'created in error',
            voidedBy: 'user-1',
            voidedAt: new Date('2026-07-10'),
            replacedBy: [{ id: 'settlement-2' }],
          },
        ]),
      });
      const usersService = buildUsersService({
        findAll: jest.fn().mockResolvedValue([{ id: 'user-1', email: 'admin@fleetos.dev' }]),
      });
      const service = new ReportsService(repository, usersService);

      const rows = await service.getVoidAudit({
        from: '2026-07-01',
        to: '2026-07-31',
        format: 'csv',
      } as never);

      expect(rows).toEqual([
        {
          settlementId: 'settlement-1',
          driverName: 'Kimmy Lee',
          voidReason: 'created in error',
          voidedByEmail: 'admin@fleetos.dev',
          voidedAt: new Date('2026-07-10'),
          replacementSettlementId: 'settlement-2',
        },
      ]);
    });

    it('returns null replacementSettlementId when the void was never corrected', async () => {
      const repository = buildRepository({
        findVoidSettlements: jest.fn().mockResolvedValue([
          {
            id: 'settlement-1',
            driver: { fullName: 'Kimmy Lee' },
            voidReason: 'test',
            voidedBy: null,
            voidedAt: new Date('2026-07-10'),
            replacedBy: [],
          },
        ]),
      });
      const service = new ReportsService(repository, buildUsersService());

      const rows = await service.getVoidAudit({
        from: '2026-07-01',
        to: '2026-07-31',
        format: 'csv',
      } as never);

      expect(rows[0]?.replacementSettlementId).toBeNull();
      expect(rows[0]?.voidedByEmail).toBeNull();
    });
  });
});
