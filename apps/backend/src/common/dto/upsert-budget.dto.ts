import { Type } from 'class-transformer';
import { IsArray, ValidateNested } from 'class-validator';
import { BudgetLimitDto } from './budget-limit.dto.js';

export class UpsertBudgetDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BudgetLimitDto)
  limits: BudgetLimitDto[];
}
