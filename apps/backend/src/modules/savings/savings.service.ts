import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateSavingsEntryDto } from '../../common/dto/create-savings-entry.dto.js';
import { CreateSavingsDto } from '../../common/dto/create-savings.dto.js';
import { UpdateSavingsDto } from '../../common/dto/update-savings.dto.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class SavingsService {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateSavingsDto, user: JwtPayload) {
    return this.prisma.savingsGoal.create({
      data: {
        familyId: user.familyId,
        name: data.name,
        targetAmount: data.targetAmount,
        priority: data.priority ?? 1,
        targetDate: data.targetDate ? new Date(data.targetDate) : null,
      },
    });
  }

  getSavings(user: JwtPayload) {
    return this.prisma.savingsGoal.findMany({
      where: {
        familyId: user.familyId,
      },
      orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async updateSaving(id: string, data: UpdateSavingsDto, user: JwtPayload) {
    const saving = await this.prisma.savingsGoal.findFirst({
      where: {
        id,
        familyId: user.familyId,
      },
    });

    if (!saving) {
      throw new NotFoundException('Накопление не найдено');
    }

    return this.prisma.savingsGoal.update({
      where: {
        id: saving.id,
      },
      data: {
        name: data.name,
        targetAmount: data.targetAmount,
        priority: data.priority,
        targetDate: data.targetDate ? new Date(data.targetDate) : undefined,
        status: data.status,
      },
    });
  }

  async createSavingsEntry(data: CreateSavingsEntryDto, user: JwtPayload) {
    if (data.goalId) {
      const goal = await this.prisma.savingsGoal.findFirst({
        where: {
          id: data.goalId,
          familyId: user.familyId,
        },
      });

      if (!goal) {
        throw new NotFoundException('Цель не найдена');
      }
    }

    if (data.type === 'RELEASE') {
      const grouped = await this.prisma.savingsEntry.findMany({
        where: {
          familyId: user.familyId,
          goalId: data.goalId ?? null,
        },
        select: { type: true, amount: true },
      });

      const amount = new Prisma.Decimal(data.amount);

      const balance = grouped.reduce((sum, group) => {
        if (group.type === 'ALLOCATION') {
          return sum.plus(group.amount);
        }
        return sum.minus(group.amount);
      }, new Prisma.Decimal(0));

      if (amount.greaterThan(balance)) {
        throw new BadRequestException('Недостаточно средств для изъятия');
      }
    }

    return this.prisma.savingsEntry.create({
      data: {
        familyId: user.familyId,
        goalId: data.goalId ?? null,
        amount: data.amount,
        type: data.type,
        occurredAt: data.occurredAt ? new Date(data.occurredAt) : new Date(),
        createdByUserId: user.sub,
      },
    });
  }

  async getSummary(user: JwtPayload) {
    const savings = await this.prisma.savingsEntry.findMany({
      where: {
        familyId: user.familyId,
      },
      select: {
        goalId: true,
        type: true,
        amount: true,
      },
    });

    const balanceOf = (entries: typeof savings) =>
      entries.reduce((sum, saving) => {
        if (saving.type === 'ALLOCATION') {
          return sum.plus(saving.amount);
        }
        return sum.minus(saving.amount);
      }, new Prisma.Decimal(0));

    const reserve = balanceOf(
      savings.filter((saving) => saving.goalId === null),
    );

    const goals = await this.prisma.savingsGoal.findMany({
      where: { familyId: user.familyId },
      orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }],
    });

    const goalsWithSaved = goals.map((goal) => ({
      ...goal,
      saved: balanceOf(savings.filter((saving) => saving.goalId === goal.id)),
    }));

    const total = goalsWithSaved.reduce(
      (sum, goal) => sum.plus(goal.saved),
      reserve,
    );

    return { total, reserve, goals: goalsWithSaved };
  }
}
