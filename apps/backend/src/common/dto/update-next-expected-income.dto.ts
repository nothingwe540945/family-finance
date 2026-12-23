import { IsDateString } from 'class-validator';

export class UpdateNextExpectedIncomeDto {
  @IsDateString()
  nextExpectedIncomeDate: string;
}
