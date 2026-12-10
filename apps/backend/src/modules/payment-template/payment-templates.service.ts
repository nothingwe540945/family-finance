import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePaymentTemplateDto } from '../../common/dto/create-payment-template.dto.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { PaymentFrequency } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class PaymentTemplatesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreatePaymentTemplateDto, user: JwtPayload) {
    if (
      data.endDate !== undefined &&
      new Date(data.endDate).getTime() < new Date(data.startDate).getTime()
    ) {
      throw new BadRequestException(
        'Дата окончания не может быть раньше даты начала',
      );
    }

    const nextDueDate = new Date(
      `${data.startDate.slice(0, 10)}T00:00:00.000Z`,
    );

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

    return this.prisma.paymentTemplate.create({
      data: {
        name: data.name,
        amount: data.amount,
        categoryId: data.categoryId || null,
        frequency: data.frequency,
        interval: data.interval,
        startDate: new Date(`${data.startDate.slice(0, 10)}T00:00:00.000Z`),
        familyId: user.familyId,
        nextDueDate: nextDueDate,
        dayOfWeek: data.dayOfWeek || null,
        dayOfMonth: data.dayOfMonth || null,
        monthOfYear: data.monthOfYear || null,
        endDate:
          data.endDate !== undefined
            ? new Date(`${data.endDate.slice(0, 10)}T00:00:00.000Z`)
            : null,
      },
    });
  }

  getPaymentTemplates(user: JwtPayload) {
    return this.prisma.paymentTemplate.findMany({
      where: {
        familyId: user.familyId,
      },
      orderBy: {
        nextDueDate: 'asc',
      },
      include: {
        category: true,
      },
    });
  }

  async changeActive(id: string, isActive: boolean, user: JwtPayload) {
    const paymentTemplate = await this.prisma.paymentTemplate.findFirst({
      where: {
        id: id,
        familyId: user.familyId,
      },
    });

    if (!paymentTemplate) {
      throw new NotFoundException('Шаблон платежа не найден');
    }

    return this.prisma.paymentTemplate.update({
      where: {
        id: id,
        familyId: user.familyId,
      },
      data: {
        isActive: isActive,
      },
    });
  }
}
