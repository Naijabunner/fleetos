import { IsIn, IsISO8601, IsOptional, IsString } from 'class-validator';
import type { ReportFormat } from '../report-export.types';

export class VoidAuditQueryDto {
  @IsOptional()
  @IsString()
  driverId?: string;

  @IsOptional()
  @IsString()
  actor?: string;

  @IsISO8601()
  from!: string;

  @IsISO8601()
  to!: string;

  @IsIn(['csv', 'xlsx', 'pdf'])
  format!: ReportFormat;
}
