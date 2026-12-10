import { IsBoolean } from 'class-validator';

export class ChangeActiveDto {
  @IsBoolean()
  isActive: boolean;
}
