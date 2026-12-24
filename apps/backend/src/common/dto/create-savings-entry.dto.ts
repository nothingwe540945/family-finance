import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
} from 'class-validator';
import { SavingsEntryType } from '../../generated/prisma/enums.js';

export class CreateSavingsEntryDto {
  @IsUUID()
  @IsOptional()
  goalId: string;

  @Matches(/^(?=.*[1-9])\d+(\.\d{1,2})?$/)
  @IsString()
  amount: string;

  @IsEnum(SavingsEntryType)
  type: SavingsEntryType;

  @IsDateString()
  @IsOptional()
  occurredAt: string;
}
