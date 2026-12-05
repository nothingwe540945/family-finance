import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterByInvitationDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;

  @IsString()
  token!: string;
}
