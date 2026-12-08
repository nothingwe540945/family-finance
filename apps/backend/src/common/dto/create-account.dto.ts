import {
  IsDateString,
  IsDecimal,
  IsEnum,
  IsString,
} from 'class-validator';
import { AccountType } from '../../generated/prisma/enums.js';

export class CreateAccountDto {
  @IsString()
  name: string;

  @IsEnum(AccountType)
  type: AccountType;

  @IsDecimal({ decimal_digits: '0,2' })
  openingBalance: string;

  @IsDateString()
  openingBalanceDate: string;
}
