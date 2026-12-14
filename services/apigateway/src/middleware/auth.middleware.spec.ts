import jwt from 'jsonwebtoken';
import { NextFunction, Request, Response } from 'express';
import { createAuthMiddleware } from './auth.middleware';
import { AuthenticatedRequest } from '../types/authenticated-request';

describe('createAuthMiddleware', () => {
  const secret = 'test-secret';
  let request: Partial<Request>;
  let response: Partial<Response>;
  let next: jest.MockedFunction<NextFunction>;

  beforeEach(() => {
    request = {
      method: 'GET',
      path: '/api/v1/books',
      originalUrl: '/api/v1/books',
      header: jest.fn().mockReturnValue(undefined),
    };
    response = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
  });

  it('accepts a valid bearer token and attaches its claims', () => {
    const token = jwt.sign({ _id: 42 }, secret);
    (request.header as jest.Mock).mockReturnValue(`Bearer ${token}`);

    createAuthMiddleware(secret)(
      request as Request,
      response as Response,
      next,
    );

    expect((request as AuthenticatedRequest).user).toMatchObject({ _id: 42 });
    expect(next).toHaveBeenCalledTimes(1);
    expect(response.status).not.toHaveBeenCalled();
  });

  it.each([undefined, 'Basic token', 'Bearer', 'Bearer one two'])(
    'rejects malformed or missing authorization: %s',
    (authorization) => {
      (request.header as jest.Mock).mockReturnValue(authorization);

      createAuthMiddleware(secret)(
        request as Request,
        response as Response,
        next,
      );

      expect(response.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    },
  );

  it('rejects invalid tokens', () => {
    (request.header as jest.Mock).mockReturnValue('Bearer invalid-token');

    createAuthMiddleware(secret)(
      request as Request,
      response as Response,
      next,
    );

    expect(response.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects validly signed tokens without a user id claim', () => {
    const token = jwt.sign({ role: 'reader' }, secret);
    (request.header as jest.Mock).mockReturnValue(`Bearer ${token}`);

    createAuthMiddleware(secret)(
      request as Request,
      response as Response,
      next,
    );

    expect(response.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows configured public routes without a token', () => {
    request.method = 'POST';
    request.originalUrl = '/api/v1/auth/login';

    createAuthMiddleware(secret)(
      request as Request,
      response as Response,
      next,
    );

    expect(next).toHaveBeenCalledTimes(1);
    expect(response.status).not.toHaveBeenCalled();
  });
});
