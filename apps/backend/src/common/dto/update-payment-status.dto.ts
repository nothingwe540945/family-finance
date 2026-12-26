import { IsIn } from 'class-validator';

export class UpdatePaymentStatusDto {
  @IsIn(['SKIPPED', 'CANCELLED'])
  status: 'SKIPPED' | 'CANCELLED';
}
