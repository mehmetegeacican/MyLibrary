import axios from 'axios';
import jwt from 'jsonwebtoken';
import { Readable } from 'stream';
import request from 'supertest';
import { createApp } from '../app';
import { GatewayConfig } from '../config';

jest.mock('axios');

const mockedAxios = jest.mocked(axios);

const config: GatewayConfig = {
  port: 3000,
  jwtSecret: 'test-secret',
  clientOrigin: 'http://localhost:5173',
  services: {
    auth: 'http://auth.test',
    authors: 'http://authors.test',
    books: 'http://books.test',
    categories: 'http://categories.test',
    legacyCategories: 'http://legacy-categories.test',
    notes: 'http://notes.test',
    users: 'http://users.test',
    stats: 'http://stats.test',
    mindmaps: 'http://mindmaps.test',
    images: 'http://images.test',
    excel: 'http://excel.test',
  },
};

const jsonResponse = (status: number, body: unknown) => ({
  status,
  headers: { 'content-type': 'application/json', 'x-upstream': 'test' },
  data: Readable.from([JSON.stringify(body)]),
});

describe('gateway routes', () => {
  const app = createApp(config);

  beforeEach(() => {
    mockedAxios.request.mockReset();
  });

  it('exposes an unauthenticated health check', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
    expect(mockedAxios.request).not.toHaveBeenCalled();
  });

  it('forwards a public login request and relays the service response', async () => {
    mockedAxios.request.mockResolvedValue(jsonResponse(201, { token: 'signed' }));

    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'reader@example.test', password: 'pass' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ token: 'signed' });
    expect(response.headers['x-upstream']).toBe('test');
    expect(mockedAxios.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'http://auth.test/api/v1/auth/login',
        method: 'POST',
        responseType: 'stream',
      }),
    );
  });

  it('validates protected API requests before forwarding', async () => {
    const response = await request(app).get('/api/v1/books/all/42');

    expect(response.status).toBe(401);
    expect(mockedAxios.request).not.toHaveBeenCalled();
  });

  it('forwards protected routes with their bearer token and query string', async () => {
    mockedAxios.request.mockResolvedValue(jsonResponse(200, [{ id: 1 }]));
    const token = jwt.sign({ _id: 42 }, config.jwtSecret);

    const response = await request(app)
      .get('/api/v1/books/all/42?include=details')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(mockedAxios.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'http://books.test/api/v1/books/all/42?include=details',
        headers: expect.objectContaining({
          authorization: `Bearer ${token}`,
        }),
      }),
    );
  });

  it('allows the unauthenticated Stripe webhook and forwards its signature', async () => {
    let forwardedBody = '';
    mockedAxios.request.mockImplementation(async (config) => {
      const requestBody = config.data as Readable;
      for await (const chunk of requestBody) {
        forwardedBody += chunk.toString();
      }
      return jsonResponse(200, { received: true });
    });

    const response = await request(app)
      .post('/api/v2/subscriptions/webhook')
      .set('Stripe-Signature', 'signature')
      .set('Content-Type', 'application/json')
      .send('{"type":"customer.subscription.updated"}');

    expect(response.status).toBe(200);
    expect(forwardedBody).toBe('{"type":"customer.subscription.updated"}');
    expect(mockedAxios.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'http://users.test/api/v2/subscriptions/webhook',
        headers: expect.objectContaining({
          'stripe-signature': 'signature',
        }),
      }),
    );
  });

  it('forwards uploaded and static image routes to the image service', async () => {
    mockedAxios.request.mockResolvedValue(jsonResponse(200, { url: 'stored' }));
    const token = jwt.sign({ _id: 42 }, config.jwtSecret);

    await request(app)
      .post('/api/v2/uploadimg')
      .set('Authorization', `Bearer ${token}`);
    expect(mockedAxios.request).toHaveBeenLastCalledWith(
      expect.objectContaining({ url: 'http://images.test/api/v2/uploadimg' }),
    );

    mockedAxios.request.mockResolvedValue(jsonResponse(200, { image: true }));
    await request(app).get('/images/books/cover.jpg');
    expect(mockedAxios.request).toHaveBeenLastCalledWith(
      expect.objectContaining({ url: 'http://images.test/images/books/cover.jpg' }),
    );
  });

  it('allows public image reads without a token', async () => {
    mockedAxios.request.mockResolvedValue(jsonResponse(200, { image: true }));

    const response = await request(app).get('/images/books/cover.jpg');

    expect(response.status).toBe(200);
    expect(mockedAxios.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'http://images.test/images/books/cover.jpg',
      }),
    );
  });

  it('returns a gateway error when a downstream service is unreachable', async () => {
    mockedAxios.request.mockRejectedValue(new Error('connection refused'));
    const token = jwt.sign({ _id: 42 }, config.jwtSecret);

    const response = await request(app)
      .get('/api/v1/books/all/42')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(502);
    expect(response.body).toEqual({
      message: 'The downstream service is unavailable',
    });
  });

  it('returns a gateway timeout when a downstream service times out', async () => {
    mockedAxios.request.mockRejectedValue(
      Object.assign(new Error('request timeout'), {
        isAxiosError: true,
        code: 'ETIMEDOUT',
      }),
    );
    const token = jwt.sign({ _id: 42 }, config.jwtSecret);

    const response = await request(app)
      .get('/api/v1/books/all/42')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(504);
    expect(response.body).toEqual({
      message: 'The downstream service timed out',
    });
  });

  it('returns not found for paths outside the registered service routes', async () => {
    const response = await request(app).get('/unknown');

    expect(response.status).toBe(404);
    expect(mockedAxios.request).not.toHaveBeenCalled();
  });
});
