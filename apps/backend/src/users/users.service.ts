import { Injectable } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import type { User } from '../generated/prisma/client';

export type SafeUser = Omit<User, 'password'>;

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
}
