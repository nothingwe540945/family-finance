import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { CreateTransactionsDto } from '../../common/dto/create-transactions.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { TransactionsService } from './transactions.service.js';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() data: CreateTransactionsDto, @CurrentUser() user: JwtPayload) {
    return this.transactionsService.create(data, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  getTransactions(@CurrentUser() user: JwtPayload) {
    return this.transactionsService.getTransactions(user);
  }
}
