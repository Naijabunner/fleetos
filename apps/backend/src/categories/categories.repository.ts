import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Category, CategoryType, Prisma } from '../generated/prisma/client';

export interface CreateCategoryData {
  type: CategoryType;
  name: string;
  description?: string;
  sortOrder?: number;
}

export interface UpdateCategoryData extends Partial<CreateCategoryData> {
  isActive?: boolean;
}

export interface FindCategoriesFilter {
  type?: CategoryType;
  search?: string;
  isActive?: boolean;
}

/**
 * Thin data-access layer wrapping Prisma queries for the `categories` domain.
 * Per docs/03-System-Architecture.md §3, services never call PrismaService
 * directly -- all Prisma access for this module goes through here.
 */
@Injectable()
export class CategoriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  findMany(filter: FindCategoriesFilter): Promise<Category[]> {
    const where: Prisma.CategoryWhereInput = {
      type: filter.type,
      isActive: filter.isActive,
      ...(filter.search && {
        name: { contains: filter.search, mode: 'insensitive' },
      }),
    };

    return this.prisma.category.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  findById(id: string): Promise<Category | null> {
    return this.prisma.category.findUnique({ where: { id } });
  }

  findByTypeAndName(type: CategoryType, name: string): Promise<Category | null> {
    return this.prisma.category.findUnique({ where: { type_name: { type, name } } });
  }

  create(data: CreateCategoryData): Promise<Category> {
    return this.prisma.category.create({ data });
  }

  update(id: string, data: UpdateCategoryData): Promise<Category> {
    return this.prisma.category.update({ where: { id }, data });
  }
}
