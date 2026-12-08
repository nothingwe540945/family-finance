import {
  BadRequestException,
  ConflictException,
  GoneException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateAccountDto } from '../../common/dto/create-account.dto.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { UpdateAccountDto } from '../../common/dto/update-account.dto.js';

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
    return this.prisma.account.findMany({
      where: {
        familyId: user.familyId,
      },
      include: {
        openingBalance: true,
      },
    });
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
}
