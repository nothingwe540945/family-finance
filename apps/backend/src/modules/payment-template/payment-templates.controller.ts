import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { CreatePaymentTemplateDto } from '../../common/dto/create-payment-template.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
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
}
