import { IsEnum, IsOptional, IsString } from 'class-validator';
import { VehicleOwnershipType, VehicleStatus } from '../../generated/prisma/client';

export class QueryVehiclesDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(VehicleStatus)
  status?: VehicleStatus;

  @IsOptional()
  @IsEnum(VehicleOwnershipType)
  ownershipType?: VehicleOwnershipType;
}
