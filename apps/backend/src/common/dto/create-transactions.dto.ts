import {
  IsDateString,
  IsDecimal,
  IsEnum,
  IsString,
  IsUUID,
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

  @IsDecimal()
  amount: string;

  @IsString()
  description: string;

  @IsDateString()
  occurredAt: string;
}
