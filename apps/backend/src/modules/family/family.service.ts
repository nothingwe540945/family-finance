import {
  ConflictException,
  GoneException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class FamilyService {
  constructor(private readonly prisma: PrismaService) {}

  async getFamily(familyId: string) {
    const family = await this.prisma.family.findUnique({
      where: {
        id: familyId,
      },
      select: {
        id: true,
        name: true,
        timezone: true,
        createdAt: true,
        nextExpectedIncomeDate: true,
      },
    });

    if (!family) {
      throw new NotFoundException('Семья не найдена');
    }

    return family;
  }

  async getMembers(familyId: string) {
    const members = await this.prisma.familyMember.findMany({
      where: {
        familyId: familyId,
      },
      select: {
        id: true,
        userId: true,
        user: {
          select: {
            email: true,
          },
        },
        role: true,
        joinedAt: true,
      },
    });

    return members;
  }

  async createInvitation(email: string, familyId: string, sub: string) {
    return await this.prisma.$transaction(async (tx) => {
      const existingInvitation = await tx.familyInvitation.findFirst({
        where: {
          email: email,
          familyId: familyId,
          status: 'PENDING',
          expiresAt: {
            gt: new Date(),
          },
        },
      });

      if (existingInvitation !== null) {
        throw new ConflictException('Приглашение уже создано');
      }

      const token = randomBytes(32).toString('hex');
      const tokenHash = createHash('sha256').update(token).digest('hex');

      const createdInvitation = await tx.familyInvitation.create({
        data: {
          email: email,
          familyId: familyId,
          tokenHash: tokenHash,
          invitedByUserId: sub,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 7000),
        },
      });

      return {
        id: createdInvitation.id,
        email: createdInvitation.email,
        expiresAt: createdInvitation.expiresAt,
        token: token,
      };
    });
  }

  async acceptInvitation(token: string, userId: string) {
    const tokenHash = createHash('sha256').update(token).digest('hex');

    const invitation = await this.prisma.familyInvitation.findUnique({
      where: {
        tokenHash: tokenHash,
      },
    });

    if (!invitation) {
      throw new NotFoundException('Приглашение не найдено');
    }

    if (invitation.status !== 'PENDING') {
      throw new ConflictException('Приглашение уже неактивно');
    }

    if (invitation.expiresAt.getTime() < Date.now()) {
      await this.prisma.familyInvitation.update({
        where: {
          id: invitation.id,
        },
        data: {
          status: 'EXPIRED',
        },
      });
      throw new GoneException('Срок действия приглашения истёк');
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    if (invitation.email !== user.email) {
      throw new ConflictException('Приглашение отправлено на другой email');
    }

    const family = await this.prisma.familyMember.findUnique({
      where: {
        userId: userId,
      },
    });

    if (family) {
      throw new ConflictException('Пользователь уже состоит в семье');
    }

    const acceptedInvitation = await this.prisma.$transaction(async (tx) => {
      await tx.familyMember.create({
        data: {
          userId: userId,
          familyId: invitation.familyId,
          role: 'MEMBER',
        },
      });

      await tx.familyInvitation.update({
        where: {
          id: invitation.id,
        },
        data: {
          status: 'ACCEPTED',
          acceptedAt: new Date(),
          acceptedByUserId: userId,
        },
      });

      return {
        familyId: invitation.familyId,
        userId: userId,
        role: 'MEMBER',
      };
    });

    return acceptedInvitation;
  }

  async updateNextExpectedIncome(familyId: string, date: string) {
    return this.prisma.family.update({
      where: { id: familyId },
      data: { nextExpectedIncomeDate: new Date(date) },
      select: { id: true, nextExpectedIncomeDate: true },
    });
  }
}
