import { IsISO8601, IsOptional, IsString } from 'class-validator';

export class CreateSettlementDto {
  @IsString()
  driverId!: string;

  @IsString()
  vehicleId!: string;

  @IsISO8601()
  periodStart!: string;

  @IsISO8601()
  periodEnd!: string;

  @IsOptional()
  @IsString()
  notes?: string;

  /** Void + recreate is the only correction mechanism — set this when this
   * settlement is replacing a voided one. */
  @IsOptional()
  @IsString()
  replacesSettlementId?: string;
}
