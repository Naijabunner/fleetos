import { IsIn, IsISO8601 } from 'class-validator';
import type { ReportFormat } from '../report-export.types';

export type TrendGranularity = 'daily' | 'weekly' | 'monthly';

export class TrendQueryDto {
  @IsIn(['daily', 'weekly', 'monthly'])
  granularity!: TrendGranularity;

  @IsISO8601()
  from!: string;

  @IsISO8601()
  to!: string;

  @IsIn(['csv', 'xlsx', 'pdf'])
  format!: ReportFormat;
}
