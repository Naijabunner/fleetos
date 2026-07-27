import { IsEnum, IsOptional, IsString } from 'class-validator';
import { DriverStatus } from '../../generated/prisma/client';

export class QueryDriversDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(DriverStatus)
  status?: DriverStatus;
}
