import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CategoriesRepository } from './categories.repository';
import type { CreateCategoryDto } from './dto/create-category.dto';
import type { UpdateCategoryDto } from './dto/update-category.dto';
import type { QueryCategoriesDto } from './dto/query-categories.dto';
import type { Category } from '../generated/prisma/client';

@Injectable()
export class CategoriesService {
  constructor(private readonly categoriesRepository: CategoriesRepository) {}

  findAll(query: QueryCategoriesDto): Promise<Category[]> {
    return this.categoriesRepository.findMany(query);
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoriesRepository.findById(id);
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    const existing = await this.categoriesRepository.findByTypeAndName(dto.type, dto.name);
    if (existing) {
      throw new ConflictException('A category with this type and name already exists');
    }
    return this.categoriesRepository.create(dto);
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);

    const type = dto.type ?? category.type;
    const name = dto.name ?? category.name;
    if (type !== category.type || name !== category.name) {
      const existing = await this.categoriesRepository.findByTypeAndName(type, name);
      if (existing) {
        throw new ConflictException('A category with this type and name already exists');
      }
    }

    return this.categoriesRepository.update(id, dto);
  }
}
