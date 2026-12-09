import {
  IsDateString,
  IsDefined,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { PaymentFrequency } from '../../generated/prisma/enums.js';

export class CreatePaymentTemplateDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @Matches(/^(?=.*[1-9])\d+(\.\d{1,2})?$/)
  amount: string;

  @IsEnum(PaymentFrequency)
  frequency: PaymentFrequency;

  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @IsInt()
  @Min(1)
  interval: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ValidateIf((object) => object.frequency === 'WEEKLY')
  @IsDefined()
  @IsInt()
  @Min(1)
  @Max(7)
  dayOfWeek?: number;

  @ValidateIf(
    (object) => object.frequency === 'MONTHLY' || object.frequency === 'YEARLY',
  )
  @IsDefined()
  @IsInt()
  @Min(1)
  @Max(31)
  dayOfMonth?: number;

  @ValidateIf((object) => object.frequency === 'YEARLY')
  @IsDefined()
  @IsInt()
  @Min(1)
  @Max(12)
  monthOfYear?: number;
}
