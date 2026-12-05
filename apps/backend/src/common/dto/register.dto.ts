import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';
import { IsValidTimezone } from '../decorators/is-valid-timezone.decorator.js';

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  familyName!: string;

  @IsString()
  @IsValidTimezone()
  @MaxLength(100)
  timezone!: string;
}
