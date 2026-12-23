import {
  IsDateString,
  IsDefined,
  IsEnum,
  IsString,
  IsUUID,
  Matches,
  ValidateIf,
} from 'class-validator';
import { TransactionType } from '../../generated/prisma/enums.js';

export class CreateTransactionsDto {
  @IsEnum(TransactionType)
  type: TransactionType;

  @IsUUID()
  accountId: string;

  @IsUUID()
  @ValidateIf((object) => object.type === 'INCOME' || object.type === 'EXPENSE')
  categoryId: string;

  @IsUUID()
  @ValidateIf((object) => object.type === 'TRANSFER')
  destinationAccountId: string;

  @Matches(/^(?=.*[1-9])\d+(\.\d{1,2})?$/)
  amount: string;

  @IsString()
  description: string;

  @IsDateString()
  occurredAt: string;

  @ValidateIf((object) => object.type === 'INCOME')
  @IsDefined()
  @IsDateString()
  nextExpectedIncomeDate?: string;
}
