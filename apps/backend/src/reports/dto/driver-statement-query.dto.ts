import { IsIn, IsISO8601, IsString } from 'class-validator';
import type { ReportFormat } from '../report-export.types';

export class DriverStatementQueryDto {
  @IsString()
  driverId!: string;

  @IsISO8601()
  from!: string;

  @IsISO8601()
  to!: string;

  @IsIn(['csv', 'xlsx', 'pdf'])
  format!: ReportFormat;
}
