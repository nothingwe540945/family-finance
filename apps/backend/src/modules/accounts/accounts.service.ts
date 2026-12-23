import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateAccountDto } from '../../common/dto/create-account.dto.js';
import { UpdateAccountDto } from '../../common/dto/update-account.dto.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateAccountDto, user: JwtPayload) {
    return this.prisma.$transaction(async (tx) => {
      const createAccount = await tx.account.create({
        data: {
          name: data.name,
          type: data.type,
          createdByUserId: user.sub,
          familyId: user.familyId,
        },
      });
      const createAccountOpeningBalance = await tx.accountOpeningBalance.create(
        {
          data: {
            accountId: createAccount.id,
            amount: data.openingBalance,
            effectiveAt: new Date(data.openingBalanceDate),
          },
        },
      );
      return { createAccount, createAccountOpeningBalance };
    });
  }

  async getAccounts(user: JwtPayload) {
    const accounts = await this.prisma.account.findMany({
      where: {
        familyId: user.familyId,
      },
      include: {
        openingBalance: true,
      },
    });

    const accountsWithBalance = accounts.map((account) => ({
      ...account,
      balance: account.openingBalance?.amount ?? new Prisma.Decimal(0),
    }));

    const transactions = await this.prisma.transaction.findMany({
      where: {
        familyId: user.familyId,
        voidedAt: null,
      },
    });

    const result = accountsWithBalance.map((account) => {
      const accountTransactions = transactions.filter(
        (transaction) =>
          (transaction.accountId === account.id ||
            transaction.destinationAccountId === account.id) &&
          (!account.openingBalance ||
            transaction.occurredAt >= account.openingBalance.effectiveAt),
      );

      const balance = accountTransactions.reduce((balance, transaction) => {
        if (transaction.type === 'INCOME') {
          return balance.plus(transaction.amount);
        }

        if (transaction.type === 'EXPENSE') {
          return balance.minus(transaction.amount);
        }

        if (
          transaction.type === 'TRANSFER' &&
          transaction.accountId === account.id
        ) {
          return balance.minus(transaction.amount);
        }

        if (
          transaction.type === 'TRANSFER' &&
          transaction.destinationAccountId === account.id
        ) {
          return balance.plus(transaction.amount);
        }

        return balance;
      }, account.balance);

      return {
        ...account,
        balance,
      };
    });

    return result;
  }

  async updateAccount(id: string, user: JwtPayload, data: UpdateAccountDto) {
    if (data.name === undefined && data.type === undefined) {
      throw new BadRequestException('Данные для обновления не переданы');
    }

    const accounts = await this.prisma.account.findFirst({
      where: {
        id: id,
        familyId: user.familyId,
      },
    });

    if (!accounts) {
      throw new NotFoundException('Счёт не найден');
    }

    return this.prisma.account.update({
      where: {
        id: accounts.id,
        familyId: accounts.familyId,
      },
      data: {
        name: data.name,
        type: data.type,
      },
    });
  }

  async getTotalBalance(user: JwtPayload) {
    const accounts = await this.getAccounts(user);

    return accounts.reduce(
      (total, account) => total.plus(account.balance),
      new Prisma.Decimal(0),
    );
  }
}
