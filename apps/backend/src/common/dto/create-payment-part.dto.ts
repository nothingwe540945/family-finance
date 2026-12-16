import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
} from 'class-validator';

export class CreatePaymentPartDto {
  @IsUUID()
  accountId: string;

  @Matches(/^(?=.*[1-9])\d+(\.\d{1,2})?$/)
  amount: string;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  description?: string;
}
