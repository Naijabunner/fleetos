import { Injectable } from '@nestjs/common';
import { DashboardRepository } from './dashboard.repository';
import { ReportsService, type TrendRow } from '../reports/reports.service';
import type { DashboardQueryDto } from './dto/dashboard-query.dto';

const DAY_MS = 1000 * 60 * 60 * 24;
const DAILY_GRANULARITY_MAX_DAYS = 31;
const WEEKLY_GRANULARITY_MAX_DAYS = 183;

export interface DashboardSummary {
  totalEarnings: number;
  totalExpenses: number;
  totalPayables: number;
  totalRemittance: { amount: number; direction: 'to_company' | 'to_driver' };
  netRevenue: number;
  activeDrivers: number;
  settlementsThisPeriod: number;
  hasData: boolean;
  hasAnySettlements: boolean;
}

export interface AttentionItem {
  settlementId: string;
  driverName: string;
  periodStart: Date;
  periodEnd: Date;
  pendingType: 'remittance' | 'payable' | 'both';
  daysPending: number;
}

/**
 * Read-only aggregation over settlement data for the landing dashboard. Like
 * `reports`, this module never recomputes financial facts -- it reads (or
 * sums) the fields the `settlements` module already maintains. The trend
 * chart in particular delegates straight to `ReportsService.getTrend()`
 * (imported from `ReportsModule`) so the dashboard and the Trend report can
 * never diverge -- see dashboard.doc.md "Judgment calls".
 */
@Injectable()
export class DashboardService {
  constructor(
    private readonly dashboardRepository: DashboardRepository,
    private readonly reportsService: ReportsService,
  ) {}

  async getSummary(dto: DashboardQueryDto): Promise<DashboardSummary> {
    const [settlements, totalSettlementsEver] = await Promise.all([
      this.dashboardRepository.findSettlementsInRange(new Date(dto.from), new Date(dto.to)),
      this.dashboardRepository.countAllSettlements(),
    ]);

    const submitted = settlements.filter((settlement) => settlement.status === 'SUBMITTED');
    const totalEarnings = submitted.reduce((sum, s) => sum + s.grossEarnings.toNumber(), 0);
    const totalExpenses = submitted.reduce((sum, s) => sum + s.totalExpenses.toNumber(), 0);
    const totalPayables = submitted.reduce((sum, s) => sum + s.totalPayables.toNumber(), 0);
    const signedRemittance = submitted.reduce((sum, s) => sum + s.totalRemittance.toNumber(), 0);

    const activeDriverCandidates = settlements.filter((settlement) => settlement.status !== 'VOID');
    const distinctDriverIds = Array.from(
      new Set(activeDriverCandidates.map((settlement) => settlement.driverId)),
    );
    const activeDrivers =
      distinctDriverIds.length === 0
        ? []
        : await this.dashboardRepository.findActiveDriverIds(distinctDriverIds);

    return {
      totalEarnings,
      totalExpenses,
      totalPayables,
      totalRemittance: {
        amount: Math.abs(signedRemittance),
        direction: signedRemittance >= 0 ? 'to_company' : 'to_driver',
      },
      netRevenue: totalEarnings - totalExpenses - totalPayables - signedRemittance,
      activeDrivers: activeDrivers.length,
      settlementsThisPeriod: settlements.length,
      hasData: settlements.length > 0,
      hasAnySettlements: totalSettlementsEver > 0,
    };
  }

  getTrend(dto: DashboardQueryDto): Promise<TrendRow[]> {
    const days = Math.max(
      1,
      Math.ceil((new Date(dto.to).getTime() - new Date(dto.from).getTime()) / DAY_MS),
    );
    const granularity =
      days <= DAILY_GRANULARITY_MAX_DAYS
        ? 'daily'
        : days <= WEEKLY_GRANULARITY_MAX_DAYS
          ? 'weekly'
          : 'monthly';

    return this.reportsService.getTrend({ granularity, from: dto.from, to: dto.to });
  }

  async getAttentionList(): Promise<AttentionItem[]> {
    const items = await this.dashboardRepository.findAttentionItems();
    const now = Date.now();

    return items.map((item) => {
      const bothPending = item.remittanceStatus === 'PENDING' && item.payableStatus === 'PENDING';
      const pendingType: AttentionItem['pendingType'] = bothPending
        ? 'both'
        : item.remittanceStatus === 'PENDING'
          ? 'remittance'
          : 'payable';

      return {
        settlementId: item.id,
        driverName: item.driver.fullName,
        periodStart: item.periodStart,
        periodEnd: item.periodEnd,
        pendingType,
        daysPending: item.submittedAt ? Math.floor((now - item.submittedAt.getTime()) / DAY_MS) : 0,
      };
    });
  }
}
