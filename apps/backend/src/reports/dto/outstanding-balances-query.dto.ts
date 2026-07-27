import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';
import type { ReportFormat } from '../report-export.types';

export class OutstandingBalancesQueryDto {
  @IsOptional()
  @IsString()
  driverId?: string;

  @IsOptional()
  @IsString()
  vehicleId?: string;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  overdueOnly?: boolean;

  @IsIn(['csv', 'xlsx', 'pdf'])
  format!: ReportFormat;
}
