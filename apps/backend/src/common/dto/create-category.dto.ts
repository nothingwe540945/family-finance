import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { CategoryType } from '../../generated/prisma/enums.js';

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(CategoryType)
  type: CategoryType;
}
