import { Injectable } from '@nestjs/common';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ReservationsService } from '../reservations/reservations.service.js';
import { SavingsService } from '../savings/savings.service.js';

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reservationsService: ReservationsService,
    private readonly savingsService: SavingsService,
  ) {}

  async getDashboard(user: JwtPayload) {
    const reservations = await this.reservationsService.getSummary(user);

    const savings = await this.savingsService.getSummary(user);

    const now = new Date();
    const monthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    );
    const monthEnd = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
    );

    const [amountIncome, amountExpense] = await Promise.all([
      this.prisma.transaction.aggregate({
        where: {
          familyId: user.familyId,
          voidedAt: null,
          type: 'INCOME',
          occurredAt: { gte: monthStart, lt: monthEnd },
        },
        _sum: {
          amount: true,
        },
      }),

      this.prisma.transaction.aggregate({
        where: {
          familyId: user.familyId,
          voidedAt: null,
          type: 'EXPENSE',
          occurredAt: { gte: monthStart, lt: monthEnd },
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    const income = amountIncome._sum.amount ?? new Prisma.Decimal(0);
    const expense = amountExpense._sum.amount ?? new Prisma.Decimal(0);

    return {
      ...reservations,
      month: {
        income: income,
        expense: expense,
      },
      savings: savings,
    };
  }
}
