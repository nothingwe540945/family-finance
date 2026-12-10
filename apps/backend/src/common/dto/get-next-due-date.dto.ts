import {
  IsDateString,
  IsDefined,
  IsEnum,
  IsInt,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { PaymentFrequency } from '../../generated/prisma/enums.js';

export class GetNextDueDate {
  @IsDateString()
  currentDate: string;

  @IsEnum(PaymentFrequency)
  frequency: PaymentFrequency;

  @IsInt()
  @Min(1)
  interval: number;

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
