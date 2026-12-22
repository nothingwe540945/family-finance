import { IsOptional, IsString, MaxLength } from 'class-validator';

export class VoidTransactionDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  voidReason?: string;
}
