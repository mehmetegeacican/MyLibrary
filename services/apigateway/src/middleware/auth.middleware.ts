import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import {
  AuthenticatedRequest,
  AuthenticatedUser,
} from '../types/authenticated-request';

const publicRoutes = new Set([
  'POST /api/v1/auth/login',
  'POST /api/v1/auth/signup',
  'POST /api/v2/subscriptions/webhook',
]);

const normalizePath = (path: string): string =>
  path.length > 1 ? path.replace(/\/+$/, '') : path;

export const isPublicRoute = (method: string, path: string): boolean => {
  const normalizedMethod = method.toUpperCase();
  const normalizedPath = normalizePath(path);

  if (
    (normalizedMethod === 'GET' || normalizedMethod === 'HEAD') &&
    (normalizedPath === '/images' || normalizedPath.startsWith('/images/'))
  ) {
    return true;
  }

  return publicRoutes.has(`${normalizedMethod} ${normalizedPath}`);
};

export const createAuthMiddleware =
  (secret: string) => (req: Request, res: Response, next: NextFunction) => {
    const requestPath = new URL(req.originalUrl, 'http://localhost').pathname;
    if (isPublicRoute(req.method, requestPath)) {
      return next();
    }

    const authorization = req.header('authorization');
    const [scheme, token, ...extraParts] = authorization?.trim().split(/\s+/) ?? [];
    if (scheme !== 'Bearer' || !token || extraParts.length > 0) {
      return res.status(401).json({ message: 'A valid bearer token is required' });
    }

    try {
      const claims = jwt.verify(token, secret);
      if (
        !claims ||
        typeof claims !== 'object' ||
        !('_id' in claims) ||
        !(
          (typeof claims._id === 'number' && Number.isFinite(claims._id)) ||
          (typeof claims._id === 'string' && claims._id.length > 0)
        )
      ) {
        return res.status(401).json({ message: 'Invalid bearer token' });
      }

      (req as AuthenticatedRequest).user = claims as AuthenticatedUser;
      return next();
    } catch {
      return res.status(401).json({ message: 'Invalid or expired bearer token' });
    }
  };
