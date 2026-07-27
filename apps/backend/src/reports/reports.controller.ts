import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { ReportsService } from './reports.service';
import { ReportExportService } from './report-export.service';
import { SettlementSummaryQueryDto } from './dto/settlement-summary-query.dto';
import { DriverStatementQueryDto } from './dto/driver-statement-query.dto';
import { OutstandingBalancesQueryDto } from './dto/outstanding-balances-query.dto';
import { ExpenseBreakdownQueryDto } from './dto/expense-breakdown-query.dto';
import { VehiclePerformanceQueryDto } from './dto/vehicle-performance-query.dto';
import { TrendQueryDto } from './dto/trend-query.dto';
import { VoidAuditQueryDto } from './dto/void-audit-query.dto';
import {
  DRIVER_STATEMENT_COLUMNS,
  EXPENSE_BREAKDOWN_COLUMNS,
  OUTSTANDING_BALANCES_COLUMNS,
  SETTLEMENT_SUMMARY_COLUMNS,
  TREND_COLUMNS,
  VEHICLE_PERFORMANCE_COLUMNS,
  VOID_AUDIT_COLUMNS,
} from './report-columns';
import { buildTrendChartConfig } from './trend-chart';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../auth/permissions';
import type { ReportExportInput, ReportFormat } from './report-export.types';

function summarize(parts: Array<[string, string | undefined | null]>): string {
  return parts
    .filter((entry): entry is [string, string] => !!entry[1])
    .map(([label, value]) => `${label}: ${value}`)
    .join(' · ');
}

@Controller('reports')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly reportExportService: ReportExportService,
  ) {}

  @Get('settlement-summary')
  @RequirePermissions(PERMISSIONS.REPORTS_VIEW)
  async settlementSummary(
    @Query() query: SettlementSummaryQueryDto,
    @Res() res: Response,
  ): Promise<void> {
    const rows = await this.reportsService.getSettlementSummary(query);
    await this.send(res, query.format, 'settlement-summary', {
      rows,
      columns: SETTLEMENT_SUMMARY_COLUMNS,
      title: 'Settlement Summary',
      filtersSummary: summarize([
        ['Period', `${query.from} to ${query.to}`],
        ['Driver ID', query.driverId],
        ['Vehicle ID', query.vehicleId],
        ['Status', query.status],
        ['Remittance status', query.remittanceStatus],
        ['Payable status', query.payableStatus],
      ]),
    });
  }

  @Get('driver-statement')
  @RequirePermissions(PERMISSIONS.REPORTS_VIEW)
  async driverStatement(
    @Query() query: DriverStatementQueryDto,
    @Res() res: Response,
  ): Promise<void> {
    const rows = await this.reportsService.getDriverStatement(query);
    await this.send(res, query.format, 'driver-statement', {
      rows,
      columns: DRIVER_STATEMENT_COLUMNS,
      title: 'Driver Statement',
      filtersSummary: summarize([
        ['Driver ID', query.driverId],
        ['Period', `${query.from} to ${query.to}`],
      ]),
    });
  }

  @Get('outstanding-balances')
  @RequirePermissions(PERMISSIONS.REPORTS_VIEW)
  async outstandingBalances(
    @Query() query: OutstandingBalancesQueryDto,
    @Res() res: Response,
  ): Promise<void> {
    const rows = await this.reportsService.getOutstandingBalances(query);
    await this.send(res, query.format, 'outstanding-balances', {
      rows,
      columns: OUTSTANDING_BALANCES_COLUMNS,
      title: 'Outstanding Balances',
      filtersSummary: summarize([
        ['Driver ID', query.driverId],
        ['Vehicle ID', query.vehicleId],
        ['Overdue only', query.overdueOnly ? 'yes' : undefined],
      ]),
    });
  }

  @Get('expense-breakdown')
  @RequirePermissions(PERMISSIONS.REPORTS_VIEW)
  async expenseBreakdown(
    @Query() query: ExpenseBreakdownQueryDto,
    @Res() res: Response,
  ): Promise<void> {
    const rows = await this.reportsService.getExpenseBreakdown(query);
    await this.send(res, query.format, 'expense-breakdown', {
      rows,
      columns: EXPENSE_BREAKDOWN_COLUMNS,
      title: 'Expense Breakdown',
      filtersSummary: summarize([
        ['Period', `${query.from} to ${query.to}`],
        ['Category ID', query.category],
        ['Driver ID', query.driverId],
        ['Vehicle ID', query.vehicleId],
      ]),
    });
  }

  @Get('vehicle-performance')
  @RequirePermissions(PERMISSIONS.REPORTS_VIEW)
  async vehiclePerformance(
    @Query() query: VehiclePerformanceQueryDto,
    @Res() res: Response,
  ): Promise<void> {
    const rows = await this.reportsService.getVehiclePerformance(query);
    await this.send(res, query.format, 'vehicle-performance', {
      rows,
      columns: VEHICLE_PERFORMANCE_COLUMNS,
      title: 'Vehicle Performance',
      filtersSummary: summarize([
        ['Period', `${query.from} to ${query.to}`],
        ['Vehicle ID', query.vehicleId],
      ]),
    });
  }

  @Get('trend')
  @RequirePermissions(PERMISSIONS.REPORTS_VIEW)
  async trend(@Query() query: TrendQueryDto, @Res() res: Response): Promise<void> {
    const rows = await this.reportsService.getTrend(query);
    const chart = query.format === 'pdf' ? buildTrendChartConfig(rows) : undefined;

    await this.send(res, query.format, 'trend', {
      rows,
      columns: TREND_COLUMNS,
      title: 'Trend',
      filtersSummary: summarize([
        ['Granularity', query.granularity],
        ['Period', `${query.from} to ${query.to}`],
      ]),
      chart,
    });
  }

  @Get('void-audit')
  @RequirePermissions(PERMISSIONS.REPORTS_VIEW, PERMISSIONS.REPORTS_AUDIT_VIEW)
  async voidAudit(@Query() query: VoidAuditQueryDto, @Res() res: Response): Promise<void> {
    const rows = await this.reportsService.getVoidAudit(query);
    await this.send(res, query.format, 'void-audit', {
      rows,
      columns: VOID_AUDIT_COLUMNS,
      title: 'Void / Audit',
      filtersSummary: summarize([
        ['Period', `${query.from} to ${query.to}`],
        ['Driver ID', query.driverId],
        ['Actor', query.actor],
      ]),
    });
  }

  private async send<T>(
    res: Response,
    format: ReportFormat,
    filename: string,
    input: ReportExportInput<T>,
  ): Promise<void> {
    const result = await this.reportExportService.export(format, input);
    res
      .set({
        'Content-Type': result.mimeType,
        'Content-Disposition': `attachment; filename="${filename}.${result.fileExtension}"`,
      })
      .send(result.buffer);
  }
}
