import * as argon2 from 'argon2';

import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  GoneException,
} from '@nestjs/common';
import { RegisterDto } from '../../common/dto/register.dto.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { LoginDto } from '../../common/dto/login.dto.js';
import { JwtService } from '@nestjs/jwt';
import { RegisterByInvitationDto } from '../../common/dto/register-by-invitation.dto.js';
import { createHash } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
    });
  }

  async register(data: RegisterDto) {
    const passwordHash = await this.hashPassword(data.password);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const createdRecord = await tx.user.create({
          data: {
            email: data.email,
            passwordHash: passwordHash,
          },
        });
        const createdFamily = await tx.family.create({
          data: {
            name: data.familyName,
            timezone: data.timezone,
            createdByUserId: createdRecord.id,
          },
        });
        const createdFamilyMember = await tx.familyMember.create({
          data: {
            userId: createdRecord.id,
            familyId: createdFamily.id,
            role: 'ADMIN',
          },
        });

        return {
          user: {
            id: createdRecord.id,
            email: createdRecord.email,
          },
          family: {
            id: createdFamily.id,
            name: createdFamily.name,
          },
          role: createdFamilyMember.role,
        };
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email уже используется');
      }

      throw error;
    }
  }

  async registerByInvitation(data: RegisterByInvitationDto) {
    const passwordHash = await this.hashPassword(data.password);

    const tokenHash = createHash('sha256').update(data.token).digest('hex');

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

    if (invitation.email !== data.email) {
      throw new ConflictException('Приглашение отправлено на другой email');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const createdRecord = await tx.user.create({
          data: {
            email: data.email,
            passwordHash: passwordHash,
          },
        });

        await tx.familyMember.create({
          data: {
            userId: createdRecord.id,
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
            acceptedByUserId: createdRecord.id,
          },
        });

        return {
          user: {
            id: createdRecord.id,
            email: createdRecord.email,
          },
          familyMember: {
            familyId: invitation.familyId,
            userId: createdRecord.id,
            role: 'MEMBER',
          },
        };
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email уже используется');
      }

      throw error;
    }
  }

  async login(data: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    const password = await argon2.verify(user.passwordHash, data.password);

    if (!password) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    const familyMember = await this.prisma.familyMember.findUnique({
      where: {
        userId: user.id,
      },
    });

    if (!familyMember) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    const jwtToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      familyId: familyMember.familyId,
      role: familyMember.role,
    });

    return { accessToken: jwtToken, tokenType: 'Bearer' };
  }
}
