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
import { CreateSavingsEntryDto } from '../../common/dto/create-savings-entry.dto.js';
import { CreateSavingsDto } from '../../common/dto/create-savings.dto.js';
import { UpdateSavingsDto } from '../../common/dto/update-savings.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { SavingsService } from './savings.service.js';

@Controller('savings')
export class SavingsController {
  constructor(private readonly savingsService: SavingsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('goals')
  create(@Body() data: CreateSavingsDto, @CurrentUser() user: JwtPayload) {
    return this.savingsService.create(data, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('goals')
  getSavings(@CurrentUser() user: JwtPayload) {
    return this.savingsService.getSavings(user);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('goals/:id')
  updateSaving(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() data: UpdateSavingsDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.savingsService.updateSaving(id, data, user);
  }

  @UseGuards(JwtAuthGuard)
  @Post('entries')
  createSavingsEntry(
    @Body() data: CreateSavingsEntryDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.savingsService.createSavingsEntry(data, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('summary')
  getSummary(@CurrentUser() user: JwtPayload) {
    return this.savingsService.getSummary(user);
  }
}
