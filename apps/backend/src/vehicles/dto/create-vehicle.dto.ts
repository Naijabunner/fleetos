import { IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { VehicleOwnershipType } from '../../generated/prisma/client';

export class CreateVehicleDto {
  @IsString()
  @MinLength(1)
  plateNumber!: string;

  @IsString()
  @MinLength(1)
  make!: string;

  @IsString()
  @MinLength(1)
  model!: string;

  @IsInt()
  @Min(1900)
  year!: number;

  @IsString()
  @MinLength(1)
  color!: string;

  @IsString()
  @MinLength(1)
  vin!: string;

  @IsEnum(VehicleOwnershipType)
  ownershipType!: VehicleOwnershipType;

  @IsOptional()
  @IsInt()
  @Min(0)
  currentOdometer?: number;
}
