import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { ChangeActiveDto } from '../../common/dto/change-active.dto.js';
import { CreatePaymentTemplateDto } from '../../common/dto/create-payment-template.dto.js';
import { GetNextDueDate } from '../../common/dto/get-next-due-date.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { getNextDueDate } from '../../common/utils/get-next-due-date.js';
import { PaymentTemplatesService } from './payment-templates.service.js';

@Controller('payment-templates')
export class PaymentTemplatesController {
  constructor(
    private readonly paymentTemplatesService: PaymentTemplatesService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body() data: CreatePaymentTemplateDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.paymentTemplatesService.create(data, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  getPaymentTemplates(@CurrentUser() user: JwtPayload) {
    return this.paymentTemplatesService.getPaymentTemplates(user);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/active')
  changeActive(
    @Param('id') id: string,
    @Body() data: ChangeActiveDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.paymentTemplatesService.changeActive(id, data.isActive, user);
  }

  @UseGuards(JwtAuthGuard)
  @Post('next-date')
  getNextDueDate(@Body() data: GetNextDueDate) {
    const currentDate = new Date(data.currentDate);

    return getNextDueDate(
      currentDate,
      data.frequency,
      data.interval,
      data.dayOfMonth,
      data.monthOfYear,
    );
  }
}
