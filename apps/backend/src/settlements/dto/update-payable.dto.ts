import { IsEnum, IsISO8601, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';
import { PayeeType } from '../../generated/prisma/client';

export class UpdatePayableDto {
  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount?: number;

  @IsOptional()
  @IsEnum(PayeeType)
  payeeType?: PayeeType;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsISO8601()
  entryDate?: string;
}
