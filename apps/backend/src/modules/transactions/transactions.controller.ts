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
import { CreateTransactionsDto } from '../../common/dto/create-transactions.dto.js';
import { VoidTransactionDto } from '../../common/dto/void-transaction.dto.js';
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

  @UseGuards(JwtAuthGuard)
  @Patch(':id/void')
  voidTransaction(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() data: VoidTransactionDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.transactionsService.voidTransaction(id, user, data);
  }
}
