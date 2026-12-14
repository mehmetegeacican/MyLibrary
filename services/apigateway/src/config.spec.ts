import { loadConfig } from './config';

describe('loadConfig', () => {
  it('loads the configured gateway secret and service URL overrides', () => {
    const config = loadConfig({
      JWT_SECRET: 'shared-secret',
      PORT: '3100',
      BOOK_SERVICE_URL: 'https://books.example.test/api',
    });

    expect(config.port).toBe(3100);
    expect(config.jwtSecret).toBe('shared-secret');
    expect(config.services.books).toBe('https://books.example.test/api');
  });

  it('uses the development defaults for local services', () => {
    const config = loadConfig({ JWT_SECRET: 'shared-secret' });

    expect(config.port).toBe(3000);
    expect(config.services.books).toBe('http://localhost:4001');
    expect(config.services.images).toBe('http://localhost:4008');
  });

  it('requires a JWT signing secret', () => {
    expect(() => loadConfig({})).toThrow('JWT_SECRET must be configured');
  });

  it('rejects invalid service URL protocols', () => {
    expect(() =>
      loadConfig({
        JWT_SECRET: 'shared-secret',
        BOOK_SERVICE_URL: 'ftp://books.example.test',
      }),
    ).toThrow('BOOK_SERVICE_URL must use HTTP or HTTPS');
  });

  it('rejects invalid listener ports', () => {
    expect(() =>
      loadConfig({ JWT_SECRET: 'shared-secret', PORT: 'invalid' }),
    ).toThrow('PORT must be an integer');
  });
});
