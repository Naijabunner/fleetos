import { IsEnum, IsIn, IsISO8601, IsOptional, IsString } from 'class-validator';
import { PayableStatus, RemittanceStatus, SettlementStatus } from '../../generated/prisma/client';
import type { ReportFormat } from '../report-export.types';

export class SettlementSummaryQueryDto {
  @IsOptional()
  @IsString()
  driverId?: string;

  @IsOptional()
  @IsString()
  vehicleId?: string;

  @IsISO8601()
  from!: string;

  @IsISO8601()
  to!: string;

  @IsOptional()
  @IsEnum(SettlementStatus)
  status?: SettlementStatus;

  @IsOptional()
  @IsEnum(RemittanceStatus)
  remittanceStatus?: RemittanceStatus;

  @IsOptional()
  @IsEnum(PayableStatus)
  payableStatus?: PayableStatus;

  @IsIn(['csv', 'xlsx', 'pdf'])
  format!: ReportFormat;
}
