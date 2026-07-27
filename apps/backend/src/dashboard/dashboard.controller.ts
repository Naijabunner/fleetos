import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService, type AttentionItem, type DashboardSummary } from './dashboard.service';
import { DashboardQueryDto } from './dto/dashboard-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../auth/permissions';
import type { TrendRow } from '../reports/reports.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions(PERMISSIONS.DASHBOARD_VIEW)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  summary(@Query() query: DashboardQueryDto): Promise<DashboardSummary> {
    return this.dashboardService.getSummary(query);
  }

  @Get('trend')
  trend(@Query() query: DashboardQueryDto): Promise<TrendRow[]> {
    return this.dashboardService.getTrend(query);
  }

  @Get('attention')
  attention(): Promise<AttentionItem[]> {
    return this.dashboardService.getAttentionList();
  }
}
