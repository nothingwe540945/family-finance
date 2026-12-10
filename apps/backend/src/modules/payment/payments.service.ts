import { ConflictException, Injectable } from '@nestjs/common';
import { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { getNextDueDate } from '../../common/utils/get-next-due-date.js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  getDuePaymentTemplates(user: JwtPayload, currentDate: Date) {
    return this.prisma.paymentTemplate.findMany({
      where: {
        isActive: true,
        nextDueDate: {
          lte: currentDate,
        },
        familyId: user.familyId,
      },
    });
  }

  async create(user: JwtPayload) {
    const currentDate = new Date();
    const paymentTemplates = await this.getDuePaymentTemplates(
      user,
      currentDate,
    );

    const results = [];

    for (const paymentTemplate of paymentTemplates) {
      let currentDueDate = paymentTemplate.nextDueDate;

      while (
        currentDueDate <= currentDate &&
        (paymentTemplate.endDate === null ||
          currentDueDate <= paymentTemplate.endDate)
      ) {
        const nextDueDate = getNextDueDate(
          currentDueDate,
          paymentTemplate.frequency,
          paymentTemplate.interval,

          paymentTemplate.dayOfMonth ?? undefined,
          paymentTemplate.monthOfYear ?? undefined,
        );

        const isFinished =
          paymentTemplate.endDate !== null &&
          nextDueDate > paymentTemplate.endDate;

        try {
          const result = await this.prisma.$transaction(async (tx) => {
            const result = await tx.paymentTemplate.updateMany({
              where: {
                id: paymentTemplate.id,
                familyId: user.familyId,
                nextDueDate: currentDueDate,
              },
              data: {
                nextDueDate: nextDueDate,
                isActive: !isFinished,
              },
            });

            if (result.count === 0) {
              throw new ConflictException('Шаблон уже изменён');
            }

            const item = await tx.payment.upsert({
              where: {
                templateId_dueDate: {
                  templateId: paymentTemplate.id,
                  dueDate: currentDueDate,
                },
              },
              create: {
                familyId: paymentTemplate.familyId,
                templateId: paymentTemplate.id,
                name: paymentTemplate.name,
                amount: paymentTemplate.amount,
                categoryId: paymentTemplate.categoryId,
                originalDueDate: currentDueDate,
                dueDate: currentDueDate,
              },
              update: {},
            });
            return item;
          });

          results.push(result);
        } catch (error) {
          if (error instanceof ConflictException) {
            break;
          } else {
            throw error;
          }
        }

        currentDueDate = nextDueDate;
      }
    }

    return results;
  }
}
