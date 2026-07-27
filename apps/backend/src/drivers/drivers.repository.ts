import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Driver, DriverStatus, Prisma } from '../generated/prisma/client';

export interface CreateDriverData {
  fullName: string;
  phone: string;
  email: string;
  licenseNumber?: string;
  licenseExpiry?: string;
  dateOfBirth?: string;
  address?: string;
  emergencyContact?: string;
}

export interface UpdateDriverData extends Partial<CreateDriverData> {
  status?: DriverStatus;
}

export interface FindDriversFilter {
  search?: string;
  status?: DriverStatus;
}

/**
 * Prisma rejects date-only strings ("2027-05-01") as an incomplete
 * ISO-8601 DateTime, even though `@IsISO8601()` accepts them and the
 * generated input types claim to accept `Date | string`. Normalize to a
 * real `Date` before it reaches the client.
 */
function toDateOrUndefined(value: string | undefined): Date | undefined {
  return value === undefined ? undefined : new Date(value);
}

/**
 * Thin data-access layer wrapping Prisma queries for the `drivers` domain.
 * Per docs/03-System-Architecture.md §3, services never call PrismaService
 * directly -- all Prisma access for this module goes through here.
 */
@Injectable()
export class DriversRepository {
  constructor(private readonly prisma: PrismaService) {}

  findMany(filter: FindDriversFilter): Promise<Driver[]> {
    const where: Prisma.DriverWhereInput = {
      status: filter.status,
      ...(filter.search && {
        OR: [
          { fullName: { contains: filter.search, mode: 'insensitive' } },
          { email: { contains: filter.search, mode: 'insensitive' } },
          { phone: { contains: filter.search, mode: 'insensitive' } },
        ],
      }),
    };

    return this.prisma.driver.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  findById(id: string): Promise<Driver | null> {
    return this.prisma.driver.findUnique({ where: { id } });
  }

  create(data: CreateDriverData): Promise<Driver> {
    return this.prisma.driver.create({
      data: {
        ...data,
        licenseExpiry: toDateOrUndefined(data.licenseExpiry),
        dateOfBirth: toDateOrUndefined(data.dateOfBirth),
      },
    });
  }

  update(id: string, data: UpdateDriverData): Promise<Driver> {
    return this.prisma.driver.update({
      where: { id },
      data: {
        ...data,
        licenseExpiry: toDateOrUndefined(data.licenseExpiry),
        dateOfBirth: toDateOrUndefined(data.dateOfBirth),
      },
    });
  }
}
