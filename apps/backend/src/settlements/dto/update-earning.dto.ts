import { IsInt, IsISO8601, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class UpdateEarningDto {
  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsISO8601()
  entryDate?: string;

  @IsOptional()
  @IsInt()
  tripCount?: number;
}
