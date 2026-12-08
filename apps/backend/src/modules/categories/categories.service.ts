import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateCategoryDto } from '../../common/dto/create-category.dto.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCategoryDto, user: JwtPayload) {
    const category = await this.prisma.category.findFirst({
      where: {
        familyId: user.familyId,
        name: data.name,
        type: data.type,
      },
    });

    if (category) {
      throw new ConflictException(
        'Категория с такими названием или типом уже существует',
      );
    }

    return await this.prisma.category.create({
      data: {
        name: data.name,
        type: data.type,
        familyId: user.familyId,
      },
    });
  }

  async getCategory(user: JwtPayload) {
    return await this.prisma.category.findMany({
      where: {
        familyId: user.familyId,
        isActive: true,
      },
    });
  }
}
