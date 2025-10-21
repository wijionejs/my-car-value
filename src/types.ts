import { Request } from 'express';
import { ISession } from './users/interfaces/session.interface';
import { User } from './users/user.entity';

export type AppRequest = Request & {
  session?: ISession;
  user?: User | null;
};
