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
import { CreateAccountDto } from '../../common/dto/create-account.dto.js';
import { AccountsService } from './accounts.service.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { UpdateAccountDto } from '../../common/dto/update-account.dto.js';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() data: CreateAccountDto, @CurrentUser() user: JwtPayload) {
    return this.accountsService.create(data, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  getAccounts(@CurrentUser() user: JwtPayload) {
    return this.accountsService.getAccounts(user);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  updateAccount(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() data: UpdateAccountDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.accountsService.updateAccount(id, user, data);
  }
}
