import { IsUUID, Matches } from 'class-validator';

export class BudgetLimitDto {
  @IsUUID()
  categoryId: string;

  @Matches(/^(?=.*[1-9])\d+(\.\d{1,2})?$/)
  limit: string;
}
