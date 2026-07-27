import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { VehiclesRepository } from './vehicles.repository';
import type { CreateVehicleDto } from './dto/create-vehicle.dto';
import type { UpdateVehicleDto } from './dto/update-vehicle.dto';
import type { QueryVehiclesDto } from './dto/query-vehicles.dto';
import type { Vehicle } from '../generated/prisma/client';

@Injectable()
export class VehiclesService {
  constructor(private readonly vehiclesRepository: VehiclesRepository) {}

  findAll(query: QueryVehiclesDto): Promise<Vehicle[]> {
    return this.vehiclesRepository.findMany(query);
  }

  async findOne(id: string): Promise<Vehicle> {
    const vehicle = await this.vehiclesRepository.findById(id);
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }
    return vehicle;
  }

  async create(dto: CreateVehicleDto): Promise<Vehicle> {
    const existing = await this.vehiclesRepository.findByPlateNumber(dto.plateNumber);
    if (existing) {
      throw new ConflictException('A vehicle with this plate number already exists');
    }
    return this.vehiclesRepository.create(dto);
  }

  async update(id: string, dto: UpdateVehicleDto): Promise<Vehicle> {
    const vehicle = await this.findOne(id);

    if (dto.plateNumber && dto.plateNumber !== vehicle.plateNumber) {
      const existing = await this.vehiclesRepository.findByPlateNumber(dto.plateNumber);
      if (existing) {
        throw new ConflictException('A vehicle with this plate number already exists');
      }
    }

    return this.vehiclesRepository.update(id, dto);
  }
}
