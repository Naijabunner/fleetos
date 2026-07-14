import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Thin data-access layer wrapping Prisma queries for the `reports` domain.
 * Per docs/03-System-Architecture.md §3, services never call PrismaService
 * directly -- all Prisma access for this module goes through here.
 */
@Injectable()
export class ReportsRepository {
  constructor(private readonly prisma: PrismaService) {}
}
