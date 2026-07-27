import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import {
  UsersRepository,
  type CreateUserInput,
  type FindUsersFilter,
  type UpdateUserInput,
} from './users.repository';
import type { User } from '../generated/prisma/client';

export type SafeUser = Omit<User, 'password'>;

const SALT_ROUNDS = 10;

function toSafeUser(user: User): SafeUser {
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findAll(filter: FindUsersFilter): Promise<SafeUser[]> {
    const users = await this.usersRepository.findMany(filter);
    return users.map(toSafeUser);
  }

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }

  async findSafeById(id: string): Promise<SafeUser | null> {
    const user = await this.usersRepository.findById(id);
    return user ? toSafeUser(user) : null;
  }

  async create(input: CreateUserInput): Promise<SafeUser> {
    const existing = await this.usersRepository.findByEmail(input.email);
    if (existing) {
      throw new ConflictException('A user with this email already exists');
    }

    const password = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await this.usersRepository.create({ ...input, password });
    return toSafeUser(user);
  }

  async update(id: string, input: UpdateUserInput): Promise<SafeUser> {
    const current = await this.usersRepository.findById(id);
    if (!current) {
      throw new NotFoundException('User not found');
    }

    if (input.email && input.email !== current.email) {
      const existing = await this.usersRepository.findByEmail(input.email);
      if (existing) {
        throw new ConflictException('A user with this email already exists');
      }
    }

    const user = await this.usersRepository.update(id, input);
    return toSafeUser(user);
  }
}
