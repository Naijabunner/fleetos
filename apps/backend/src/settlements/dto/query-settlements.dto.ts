import { IsEnum, IsOptional, IsString } from 'class-validator';
import { SettlementStatus } from '../../generated/prisma/client';

export class QuerySettlementsDto {
  @IsOptional()
  @IsString()
  driverId?: string;

  @IsOptional()
  @IsString()
  vehicleId?: string;

  @IsOptional()
  @IsEnum(SettlementStatus)
  status?: SettlementStatus;
}
