import { Body, Controller, Post } from '@nestjs/common';
import { RegisterDto } from '../../common/dto/register.dto.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from '../../common/dto/login.dto.js';
import { RegisterByInvitationDto } from '../../common/dto/register-by-invitation.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() data: RegisterDto) {
    return this.authService.register(data);
  }

  @Post('login')
  login(@Body() data: LoginDto) {
    return this.authService.login(data);
  }

  @Post('register-by-invitation')
  registerByInvitation(@Body() data: RegisterByInvitationDto) {
    return this.authService.registerByInvitation(data);
  }
}
