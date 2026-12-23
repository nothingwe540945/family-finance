import { Injectable } from '@nestjs/common';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AccountsService } from '../accounts/accounts.service.js';

@Injectable()
export class ReservationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accountsService: AccountsService,
  ) {}

  async getSummary(user: JwtPayload) {
    const nextDate = await this.prisma.family.findUnique({
      where: {
        id: user.familyId,
      },
      select: {
        nextExpectedIncomeDate: true,
      },
    });

    const payments = await this.prisma.payment.findMany({
      where: {
        familyId: user.familyId,
        status: { in: ['UPCOMING', 'PARTIALLY_PAID'] },
        ...(nextDate?.nextExpectedIncomeDate
          ? { dueDate: { lte: nextDate.nextExpectedIncomeDate } }
          : {}),
      },
      select: {
        id: true,
        name: true,
        dueDate: true,
        status: true,
        categoryId: true,
        amount: true,
        parts: {
          select: {
            transaction: { select: { amount: true } },
          },
        },
      },
      orderBy: { dueDate: 'asc' },
    });

    const result = payments.reduce(
      (acc, payment) => {
        const paid = payment.parts.reduce(
          (sum, part) => sum.plus(part.transaction.amount),
          new Prisma.Decimal(0),
        );
        const remaining = payment.amount.minus(paid);

        if (remaining.lessThanOrEqualTo(0)) {
          return acc;
        }

        acc.reserved = acc.reserved.plus(remaining);
        acc.obligations.push({
          id: payment.id,
          name: payment.name,
          dueDate: payment.dueDate,
          status: payment.status,
          categoryId: payment.categoryId,
          amount: payment.amount,
          paid: paid,
          remaining: remaining,
        });
        return acc;
      },
      {
        reserved: new Prisma.Decimal(0),
        obligations: [] as Array<{
          id: string;
          name: string;
          dueDate: Date;
          status: string;
          categoryId: string | null;
          amount: Prisma.Decimal;
          paid: Prisma.Decimal;
          remaining: Prisma.Decimal;
        }>,
      },
    );

    const balance = await this.accountsService.getTotalBalance(user);

    return {
      balance: balance,
      reserved: result.reserved,
      freeMoney: balance.minus(result.reserved),
      periodEnd: nextDate?.nextExpectedIncomeDate,
      obligations: result.obligations,
    };
  }
}
