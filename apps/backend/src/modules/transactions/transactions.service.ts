import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTransactionsDto } from '../../common/dto/create-transactions.dto.js';
import { VoidTransactionDto } from '../../common/dto/void-transaction.dto.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { Prisma } from '../../generated/prisma/client.js';
import type { CategoryType } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateTransactionsDto, user: JwtPayload) {
    const account = await this.prisma.account.findFirst({
      where: {
        id: data.accountId,
        familyId: user.familyId,
        isActive: true,
      },
    });

    if (!account) {
      throw new NotFoundException('Счёт не найден');
    }

    if (data.type === 'TRANSFER') {
      const accountDestination = await this.prisma.account.findFirst({
        where: {
          id: data.destinationAccountId,
          familyId: user.familyId,
          isActive: true,
        },
      });

      if (!accountDestination) {
        throw new NotFoundException('Счёт получателя не найден');
      }

      if (accountDestination.id === account.id) {
        throw new ConflictException('Перевод на собственный счёт невозможен');
      }

      return await this.prisma.transaction.create({
        data: {
          accountId: data.accountId,
          amount: data.amount,
          description: data.description,
          categoryId: null,
          occurredAt: data.occurredAt,
          destinationAccountId: accountDestination.id,
          type: data.type,
          familyId: user.familyId,
          createdByUserId: user.sub,
        },
      });
    }

    const category = await this.prisma.category.findFirst({
      where: {
        id: data.categoryId,
        familyId: user.familyId,
        type: data.type as CategoryType,
        isActive: true,
      },
    });

    if (!category) {
      throw new NotFoundException('Категория не найдена');
    }

    if (data.type === 'INCOME') {
      const [transaction] = await this.prisma.$transaction([
        this.prisma.transaction.create({
          data: {
            accountId: data.accountId,
            amount: data.amount,
            description: data.description,
            categoryId: category.id,
            occurredAt: data.occurredAt,
            type: data.type,
            familyId: user.familyId,
            createdByUserId: user.sub,
          },
        }),
        this.prisma.family.update({
          where: { id: user.familyId },
          data: {
            nextExpectedIncomeDate: new Date(data.nextExpectedIncomeDate!),
          },
        }),
      ]);

      const part = transaction.amount
        .mul('0.1')
        .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
      return { ...transaction, savingsRecommendation: part };
    }

    return await this.prisma.transaction.create({
      data: {
        accountId: data.accountId,
        amount: data.amount,
        description: data.description,
        categoryId: data.categoryId,
        occurredAt: data.occurredAt,
        type: data.type,
        familyId: user.familyId,
        createdByUserId: user.sub,
      },
    });
  }

  getTransactions(user: JwtPayload) {
    return this.prisma.transaction.findMany({
      where: {
        familyId: user.familyId,
        voidedAt: null,
      },
      orderBy: {
        occurredAt: 'desc',
      },
      include: {
        account: true,
        destinationAccount: true,
        category: true,
      },
    });
  }

  async voidTransaction(
    id: string,
    user: JwtPayload,
    data: VoidTransactionDto,
  ) {
    const transaction = await this.prisma.transaction.findFirst({
      where: {
        id: id,
        familyId: user.familyId,
      },
      include: { paymentPart: { select: { id: true } } },
    });

    if (!transaction) {
      throw new NotFoundException('Операция не найдена');
    }

    if (transaction.voidedAt) {
      throw new ConflictException('Операция уже отменена');
    }

    if (transaction.paymentPart) {
      throw new ConflictException(
        'Операцию, созданную оплатой платежа, нельзя отменить',
      );
    }

    return this.prisma.transaction.update({
      where: {
        id: id,
        familyId: user.familyId,
      },
      data: {
        voidedAt: new Date(),
        voidedByUserId: user.sub,
        voidReason: data.voidReason ?? null,
      },
    });
  }
}
