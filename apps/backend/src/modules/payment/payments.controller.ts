import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { CreatePaymentPartDto } from '../../common/dto/create-payment-part.dto.js';
import { CreatePaymentDto } from '../../common/dto/create-payment.dto.js';
import { UpdatePaymentStatusDto } from '../../common/dto/update-payment-status.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { PaymentsService } from './payments.service.js';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentService: PaymentsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('generate')
  create(@CurrentUser() user: JwtPayload) {
    return this.paymentService.create(user);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  getPayments(@CurrentUser() user: JwtPayload) {
    return this.paymentService.getPayments(user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  getPayment(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.paymentService.getPayment(id, user);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/parts')
  createPaymentPart(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() data: CreatePaymentPartDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.paymentService.createPaymentPart(id, data, user);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  createPayment(
    @Body() data: CreatePaymentDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.paymentService.createPayment(data, user);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/status')
  updatePaymentStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() data: UpdatePaymentStatusDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.paymentService.updatePaymentStatus(id, data, user);
  }
}
