import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { CreateCategoryDto } from '../../common/dto/create-category.dto.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import type { JwtPayload } from '../../common/types/jwt-payload.interface.js';
import { CategoriesService } from './categories.service.js';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() data: CreateCategoryDto, @CurrentUser() user: JwtPayload) {
    return this.categoriesService.create(data, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  getCategories(@CurrentUser() user: JwtPayload) {
    return this.categoriesService.getCategory(user);
  }
}
