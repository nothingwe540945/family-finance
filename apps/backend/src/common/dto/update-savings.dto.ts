import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { SavingsGoalStatus } from '../../generated/prisma/enums.js';

export class UpdateSavingsDto {
  @IsNotEmpty()
  @IsOptional()
  @MaxLength(150)
  @IsString()
  name: string;

  @Matches(/^(?=.*[1-9])\d+(\.\d{1,2})?$/)
  @IsOptional()
  @IsString()
  targetAmount: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  priority: number;

  @IsOptional()
  @IsDateString()
  targetDate: string;

  @IsEnum(SavingsGoalStatus)
  @IsOptional()
  status: SavingsGoalStatus;
}
