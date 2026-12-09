import {
  Body,
  Controller,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { LoginDto } from '../../common/dto/login.dto.js';
import { RegisterByInvitationDto } from '../../common/dto/register-by-invitation.dto.js';
import { RegisterDto } from '../../common/dto/register.dto.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() data: RegisterDto) {
    return this.authService.register(data);
  }

  @Post('login')
  async login(
    @Body() data: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(data);
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return {
      accessToken: result.accessToken,
      tokenType: result.tokenType,
    };
  }

  @Post('register-by-invitation')
  registerByInvitation(@Body() data: RegisterByInvitationDto) {
    return this.authService.registerByInvitation(data);
  }

  @Post('refresh')
  async refresh(
    @Res({ passthrough: true }) res: Response,
    @Req() req: Request,
  ) {
    if (!req.cookies.refreshToken) {
      throw new UnauthorizedException('Куки не найдены');
    }
    const result = await this.authService.refresh(req.cookies.refreshToken);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return {
      accessToken: result.accessToken,
      tokenType: result.tokenType,
    };
  }

  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response, @Req() req: Request) {
    if (!req.cookies.refreshToken) {
      throw new UnauthorizedException('Куки не найдены');
    }
    await this.authService.logout(req.cookies.refreshToken);

    res.clearCookie('refreshToken', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });
    return 'Выход совершён';
  }
}
