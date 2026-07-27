import { IsString, MinLength } from 'class-validator';

export class VoidSettlementDto {
  @IsString()
  @MinLength(1)
  voidReason!: string;
}
