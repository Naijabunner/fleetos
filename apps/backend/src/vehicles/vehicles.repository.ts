import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type {
  Prisma,
  Vehicle,
  VehicleOwnershipType,
  VehicleStatus,
} from '../generated/prisma/client';

export interface CreateVehicleData {
  plateNumber: string;
  make: string;
  model: string;
  year: number;
  color: string;
  vin: string;
  ownershipType: VehicleOwnershipType;
  currentOdometer?: number;
}

export interface UpdateVehicleData extends Partial<CreateVehicleData> {
  status?: VehicleStatus;
}

export interface FindVehiclesFilter {
  search?: string;
  status?: VehicleStatus;
  ownershipType?: VehicleOwnershipType;
}

/**
 * Thin data-access layer wrapping Prisma queries for the `vehicles` domain.
 * Per docs/03-System-Architecture.md §3, services never call PrismaService
 * directly -- all Prisma access for this module goes through here.
 */
@Injectable()
export class VehiclesRepository {
  constructor(private readonly prisma: PrismaService) {}

  findMany(filter: FindVehiclesFilter): Promise<Vehicle[]> {
    const where: Prisma.VehicleWhereInput = {
      status: filter.status,
      ownershipType: filter.ownershipType,
      ...(filter.search && {
        OR: [
          { plateNumber: { contains: filter.search, mode: 'insensitive' } },
          { make: { contains: filter.search, mode: 'insensitive' } },
          { model: { contains: filter.search, mode: 'insensitive' } },
          { vin: { contains: filter.search, mode: 'insensitive' } },
        ],
      }),
    };

    return this.prisma.vehicle.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  findById(id: string): Promise<Vehicle | null> {
    return this.prisma.vehicle.findUnique({ where: { id } });
  }

  findByPlateNumber(plateNumber: string): Promise<Vehicle | null> {
    return this.prisma.vehicle.findUnique({ where: { plateNumber } });
  }

  create(data: CreateVehicleData): Promise<Vehicle> {
    return this.prisma.vehicle.create({ data });
  }

  update(id: string, data: UpdateVehicleData): Promise<Vehicle> {
    return this.prisma.vehicle.update({ where: { id }, data });
  }
}
