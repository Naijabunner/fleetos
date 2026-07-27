import { Injectable, NotFoundException } from '@nestjs/common';
import { DriversRepository } from './drivers.repository';
import type { CreateDriverDto } from './dto/create-driver.dto';
import type { UpdateDriverDto } from './dto/update-driver.dto';
import type { QueryDriversDto } from './dto/query-drivers.dto';
import type { Driver } from '../generated/prisma/client';

@Injectable()
export class DriversService {
  constructor(private readonly driversRepository: DriversRepository) {}

  findAll(query: QueryDriversDto): Promise<Driver[]> {
    return this.driversRepository.findMany(query);
  }

  async findOne(id: string): Promise<Driver> {
    const driver = await this.driversRepository.findById(id);
    if (!driver) {
      throw new NotFoundException('Driver not found');
    }
    return driver;
  }

  create(dto: CreateDriverDto): Promise<Driver> {
    return this.driversRepository.create(dto);
  }

  async update(id: string, dto: UpdateDriverDto): Promise<Driver> {
    await this.findOne(id);
    return this.driversRepository.update(id, dto);
  }
}
