import { IsISO8601, IsOptional, IsString } from 'class-validator';

/** Only valid while the settlement is DRAFT — enforced in the service layer. */
export class UpdateSettlementDto {
  @IsOptional()
  @IsString()
  driverId?: string;

  @IsOptional()
  @IsString()
  vehicleId?: string;

  @IsOptional()
  @IsISO8601()
  periodStart?: string;

  @IsOptional()
  @IsISO8601()
  periodEnd?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
