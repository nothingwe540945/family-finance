import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateSavingsDto {
  @IsNotEmpty()
  @MaxLength(150)
  @IsString()
  name: string;

  @Matches(/^(?=.*[1-9])\d+(\.\d{1,2})?$/)
  @IsString()
  targetAmount: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  priority: number;

  @IsOptional()
  @IsDateString()
  targetDate: string;
}
