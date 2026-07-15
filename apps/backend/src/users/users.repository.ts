import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Role, User } from '../generated/prisma/client';

export interface CreateUserInput {
  email: string;
  password: string;
  name?: string;
  role: Role;
}

/**
 * Thin data-access layer wrapping Prisma queries for the `users` domain.
 * Per docs/03-System-Architecture.md §3, services never call PrismaService
 * directly -- all Prisma access for this module goes through here.
 */
@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  create(data: CreateUserInput): Promise<User> {
    return this.prisma.user.create({ data });
  }
}
