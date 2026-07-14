import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Thin data-access layer wrapping Prisma queries for the `remittances` domain.
 * Per docs/03-System-Architecture.md §3, services never call PrismaService
 * directly -- all Prisma access for this module goes through here.
 */
@Injectable()
export class RemittancesRepository {
  constructor(private readonly prisma: PrismaService) {}
}
