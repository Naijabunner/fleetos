import { IsISO8601, IsNumber, IsOptional, IsString } from 'class-validator';

/** amount is signed: positive = driver -> company, negative = company -> driver. */
export class CreateRemittanceDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  amount!: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsISO8601()
  entryDate?: string;
}
