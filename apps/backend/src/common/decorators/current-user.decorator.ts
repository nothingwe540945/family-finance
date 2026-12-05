import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UserRequest } from '../guards/jwt-auth.guard.js';

export const CurrentUser = createParamDecorator(
  (data: undefined, context: ExecutionContext) => {
    const request: UserRequest = context
      .switchToHttp()
      .getRequest<UserRequest>();

    return request.user;
  },
);
