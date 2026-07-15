import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { UsersRepository, type CreateUserInput } from './users.repository';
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
}
