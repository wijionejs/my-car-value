import { ExecutionContext, createParamDecorator } from '@nestjs/common';
import { ISession } from '../interfaces/session.interface';
import { User } from '../user.entity';

export const CurrentUser = createParamDecorator(
  (_: never, context: ExecutionContext) => {
    const request = context
      .switchToHttp()
      .getRequest<Request & { session: ISession; user?: User | null }>();
    return request.user;
  },
);
