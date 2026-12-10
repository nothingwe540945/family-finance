import { BadRequestException } from '@nestjs/common';
import { PaymentFrequency } from '../../generated/prisma/enums.js';

export function getNextDueDate(
  currentDate: Date,
  frequency: PaymentFrequency,
  interval: number,
  dayOfMonth?: number,
  monthOfYear?: number,
) {
  const date = new Date(currentDate);

  if (frequency === 'DAILY') {
    date.setUTCDate(date.getUTCDate() + interval);
    return date;
  }

  if (frequency === 'WEEKLY') {
    date.setUTCDate(date.getUTCDate() + interval * 7);
    return date;
  }

  if (frequency === 'MONTHLY' && dayOfMonth !== undefined) {
    const targetMonth = date.getUTCMonth() + interval;

    const lastDay = new Date(
      Date.UTC(date.getUTCFullYear(), targetMonth + 1, 0),
    ).getUTCDate();

    const targetDay = Math.min(dayOfMonth, lastDay);

    const newDate = new Date(
      Date.UTC(currentDate.getUTCFullYear(), targetMonth, targetDay),
    );

    return newDate;
  }

  if (
    frequency === 'YEARLY' &&
    dayOfMonth !== undefined &&
    monthOfYear !== undefined
  ) {
    const lastDay = new Date(
      Date.UTC(date.getUTCFullYear() + interval, monthOfYear, 0),
    ).getUTCDate();

    const targetDay = Math.min(dayOfMonth, lastDay);

    const newDate = new Date(
      Date.UTC(
        currentDate.getUTCFullYear() + interval,
        monthOfYear - 1,
        targetDay,
      ),
    );

    return newDate;
  }

  throw new BadRequestException('Некорректные параметры повторения');
}
