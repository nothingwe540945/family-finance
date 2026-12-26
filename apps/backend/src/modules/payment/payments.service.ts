import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreatePaymentPartDto } from '../../common/dto/create-payment-part.dto.js';
import { CreatePaymentDto } from '../../common/dto/create-payment.dto.js';
import { UpdatePaymentStatusDto } from '../../common/dto/update-payment-status.dto.js';
import { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { getNextDueDate } from '../../common/utils/get-next-due-date.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';

type GeneratedPayment = Awaited<ReturnType<PrismaService['payment']['upsert']>>;

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly logger = new Logger(PaymentsService.name);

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

    const results: GeneratedPayment[] = [];

    for (const paymentTemplate of paymentTemplates) {
      let currentDueDate = paymentTemplate.nextDueDate;

      try {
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
      } catch (error) {
        if (error instanceof BadRequestException) {
          this.logger.warn(
            `Шаблон ${paymentTemplate.id} («${paymentTemplate.name}») пропущен: ${error.message}`,
          );
          continue; // теперь это continue для for
        }
        throw error;
      }
    }

    return results;
  }

  getPayments(user: JwtPayload) {
    return this.prisma.payment.findMany({
      where: {
        familyId: user.familyId,
      },
      orderBy: {
        dueDate: 'asc',
      },
      include: {
        category: true,
        template: true,
        parts: {
          include: {
            transaction: true,
          },
        },
      },
    });
  }

  async getPayment(id: string, user: JwtPayload) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: id,
        familyId: user.familyId,
      },
      include: {
        category: true,
        template: true,
        parts: {
          include: {
            transaction: true,
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Платёж не найден');
    }

    return payment;
  }

  async createPaymentPart(
    id: string,
    data: CreatePaymentPartDto,
    user: JwtPayload,
  ) {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const payment = await tx.payment.findFirst({
            where: {
              id: id,
              familyId: user.familyId,
            },
            include: {
              category: true,
              template: true,
              parts: {
                include: {
                  transaction: true,
                },
              },
            },
          });

          if (!payment) {
            throw new NotFoundException('Платёж не найден');
          }

          if (payment.status === 'SKIPPED' || payment.status === 'CANCELLED') {
            throw new ConflictException('Данный тип платежа нельзя оплатить');
          }

          const paid = payment.parts.reduce(
            (accumulator, currentValue) =>
              accumulator.plus(currentValue.transaction.amount),
            new Prisma.Decimal(0),
          );

          const remaining = payment.amount.minus(paid);

          if (remaining.lessThanOrEqualTo(0)) {
            throw new ConflictException('Платёж уже полностью оплачен');
          }

          const account = await tx.account.findFirst({
            where: {
              id: data.accountId,
              familyId: user.familyId,
              isActive: true,
            },
          });

          if (!account) {
            throw new NotFoundException('Счёт не найден');
          }

          const amount = new Prisma.Decimal(data.amount);

          if (!amount.greaterThan(0) || !amount.lessThanOrEqualTo(remaining)) {
            throw new ConflictException(
              'Сумма платежа должна быть положительной и не превышать остаток.',
            );
          }

          const createdTransaction = await tx.transaction.create({
            data: {
              familyId: user.familyId,
              type: 'EXPENSE',
              accountId: data.accountId,
              categoryId: payment.categoryId,
              amount: amount,
              description: data.description,
              occurredAt: new Date(),
              createdByUserId: user.sub,
            },
          });

          const createdPaymentPart = await tx.paymentPart.create({
            data: {
              paymentId: payment.id,
              transactionId: createdTransaction.id,
            },
          });

          const newRemaining = remaining.minus(amount);

          await tx.payment.update({
            where: {
              id: payment.id,
            },
            data: {
              status: newRemaining.equals(0) ? 'PAID' : 'PARTIALLY_PAID',
            },
          });

          return createdPaymentPart;
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        },
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2034'
      ) {
        throw new ConflictException(
          'Конфликт параллельных операций. Повторите запрос.',
        );
      }

      throw error;
    }
  }

  async createPayment(data: CreatePaymentDto, user: JwtPayload) {
    if (data.categoryId) {
      const category = await this.prisma.category.findFirst({
        where: {
          id: data.categoryId,
          familyId: user.familyId,
          type: 'EXPENSE',
          isActive: true,
        },
      });

      if (!category) {
        throw new NotFoundException('Категория не найдена');
      }
    }

    const dueDate = new Date(`${data.dueDate.slice(0, 10)}T00:00:00.000Z`);

    return this.prisma.payment.create({
      data: {
        familyId: user.familyId,
        name: data.name,
        amount: data.amount,
        categoryId: data.categoryId ?? null,
        originalDueDate: new Date(dueDate),
        dueDate: new Date(dueDate),
      },
    });
  }

  async updatePaymentStatus(
    id: string,
    data: UpdatePaymentStatusDto,
    user: JwtPayload,
  ) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id,
        familyId: user.familyId,
      },
    });

    if (!payment) {
      throw new NotFoundException('Платёж не найден');
    }

    if (
      payment.status === 'PAID' ||
      payment.status === 'SKIPPED' ||
      payment.status === 'CANCELLED'
    ) {
      throw new ConflictException('Статус платежа не подходит');
    }

    return await this.prisma.payment.update({
      where: {
        id: payment.id,
      },
      data: {
        status: data.status,
      },
    });
  }
}
