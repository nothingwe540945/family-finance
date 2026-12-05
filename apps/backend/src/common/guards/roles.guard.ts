import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { UserRequest } from '../guards/jwt-auth.guard.js';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<UserRequest>();
    const roles = this.reflector.get<string[] | undefined>(
      'roles',
      context.getHandler(),
    );

    if (!roles) {
      return true;
    }

    if (!roles.includes(request.user.role)) {
      throw new ForbiddenException('Доступ запрещён');
    }

    return true;
  }
}
