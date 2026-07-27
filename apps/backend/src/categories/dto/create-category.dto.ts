import { IsEnum, IsInt, IsOptional, IsString, MinLength } from 'class-validator';
import { CategoryType } from '../../generated/prisma/client';

export class CreateCategoryDto {
  @IsEnum(CategoryType)
  type!: CategoryType;

  @IsString()
  @MinLength(1)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}
