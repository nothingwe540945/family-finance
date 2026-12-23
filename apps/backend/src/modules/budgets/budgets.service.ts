import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UpsertBudgetDto } from '../../common/dto/upsert-budget.dto.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class BudgetsService {
  constructor(private readonly prisma: PrismaService) {}

  async upsert(
    year: number,
    month: number,
    data: UpsertBudgetDto,
    user: JwtPayload,
  ) {
    if (year < 2000 || year > 2100 || month < 1 || month > 12) {
      throw new BadRequestException('Некорректный год или месяц');
    }

    const categoryIds = data.limits.map((item) => item.categoryId);

    const uniqueCategoryIds = [...new Set(categoryIds)];

    if (uniqueCategoryIds.length !== categoryIds.length) {
      throw new BadRequestException('Категории не должны повторяться');
    }

    const categories = await this.prisma.category.findMany({
      where: {
        id: { in: uniqueCategoryIds },
        familyId: user.familyId,
        type: 'EXPENSE',
        isActive: true,
      },
      select: { id: true },
    });

    if (categories.length !== uniqueCategoryIds.length) {
      throw new NotFoundException('Категория не найдена');
    }

    return this.prisma.budget.upsert({
      where: {
        familyId_year_month: { familyId: user.familyId, year, month },
      },
      create: {
        familyId: user.familyId,
        year,
        month,
        categoryLimits: {
          create: data.limits.map((item) => ({
            categoryId: item.categoryId,
            limit: item.limit,
          })),
        },
      },
      update: {
        categoryLimits: {
          deleteMany: {},
          create: data.limits.map((item) => ({
            categoryId: item.categoryId,
            limit: item.limit,
          })),
        },
      },
      include: { categoryLimits: true },
    });
  }

  async get(year: number, month: number, user: JwtPayload) {
    if (year < 2000 || year > 2100 || month < 1 || month > 12) {
      throw new BadRequestException('Некорректный год или месяц');
    }

    const budget = await this.prisma.budget.findUnique({
      where: {
        familyId_year_month: { familyId: user.familyId, year, month },
      },
      include: { categoryLimits: true },
    });

    if (!budget) {
      throw new NotFoundException('Бюджет не найден');
    }

    return budget;
  }
}
