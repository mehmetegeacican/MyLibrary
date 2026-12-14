import { Request } from 'express';

export interface AuthenticatedUser {
  _id: number | string;
  [claim: string]: unknown;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}
