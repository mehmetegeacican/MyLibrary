import { createServer, Server } from 'http';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../app';
import { GatewayConfig } from '../config';

describe('gateway proxy integration', () => {
  const jwtSecret = 'integration-secret';
  let upstreamServer: Server;
  let app: ReturnType<typeof createApp>;
  let receivedRequest: {
    method?: string;
    url?: string;
    authorization?: string;
    body: string;
  } = { body: '' };

  beforeAll(async () => {
    upstreamServer = createServer((incoming, outgoing) => {
      let body = '';
      incoming.setEncoding('utf8');
      incoming.on('data', (chunk: string) => {
        body += chunk;
      });
      incoming.on('end', () => {
        receivedRequest = {
          method: incoming.method,
          url: incoming.url,
          authorization: incoming.headers.authorization,
          body,
        };
        outgoing.writeHead(202, { 'content-type': 'application/json' });
        outgoing.end(JSON.stringify({ forwarded: true }));
      });
    });

    await new Promise<void>((resolve) => {
      upstreamServer.listen(0, '127.0.0.1', resolve);
    });

    const address = upstreamServer.address();
    if (!address || typeof address === 'string') {
      throw new Error('Unable to determine upstream test server address');
    }

    const config: GatewayConfig = {
      port: 3000,
      jwtSecret,
      clientOrigin: 'http://localhost:5173',
      services: {
        auth: 'http://auth.test',
        authors: 'http://authors.test',
        books: `http://127.0.0.1:${address.port}`,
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
    app = createApp(config);
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      upstreamServer.close((error) => (error ? reject(error) : resolve()));
    });
  });

  it('streams the original body, query, and bearer token to the service', async () => {
    const token = jwt.sign({ _id: 42 }, jwtSecret);
    const body = '{"name":"A book","category":["fiction"]}';

    const response = await request(app)
      .post('/api/v1/books?source=import')
      .set('Authorization', `Bearer ${token}`)
      .set('Content-Type', 'application/json')
      .send(body);

    expect(response.status).toBe(202);
    expect(response.body).toEqual({ forwarded: true });
    expect(receivedRequest).toEqual({
      method: 'POST',
      url: '/api/v1/books?source=import',
      authorization: `Bearer ${token}`,
      body,
    });
  });
});
