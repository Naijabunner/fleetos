import { IsISO8601, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateRemittanceDto {
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  amount?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsISO8601()
  entryDate?: string;
}
