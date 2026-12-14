export interface GatewayConfig {
  port: number;
  jwtSecret: string;
  clientOrigin: string;
  services: {
    auth: string;
    authors: string;
    books: string;
    categories: string;
    legacyCategories: string;
    notes: string;
    users: string;
    stats: string;
    mindmaps: string;
    images: string;
    excel: string;
  };
}

const serviceUrl = (
  env: NodeJS.ProcessEnv,
  key: string,
  defaultUrl: string,
): string => {
  const value = (env[key] || defaultUrl).replace(/\/+$/, '');
  const parsedUrl = new URL(value);
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new Error(`${key} must use HTTP or HTTPS`);
  }
  return value;
};

export const loadConfig = (
  env: NodeJS.ProcessEnv = process.env,
): GatewayConfig => {
  const jwtSecret = env.JWT_SECRET || env.SECRET;
  if (!jwtSecret?.trim()) {
    throw new Error('JWT_SECRET must be configured with the auth service signing secret');
  }

  const port = Number(env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  return {
    port,
    jwtSecret,
    clientOrigin: env.CLIENT_ORIGIN || 'http://localhost:5173',
    services: {
      auth: serviceUrl(env, 'AUTH_SERVICE_URL', 'http://localhost:4000'),
      authors: serviceUrl(env, 'AUTHOR_SERVICE_URL', 'http://localhost:8080'),
      books: serviceUrl(env, 'BOOK_SERVICE_URL', 'http://localhost:4001'),
      categories: serviceUrl(env, 'CATEGORY_SERVICE_URL', 'http://localhost:4002'),
      legacyCategories: serviceUrl(
        env,
        'LEGACY_CATEGORY_SERVICE_URL',
        'http://localhost:4010',
      ),
      notes: serviceUrl(env, 'NOTE_SERVICE_URL', 'http://localhost:4004'),
      users: serviceUrl(env, 'USER_SERVICE_URL', 'http://localhost:4005'),
      stats: serviceUrl(env, 'STATS_SERVICE_URL', 'http://localhost:4003'),
      mindmaps: serviceUrl(env, 'MINDMAP_SERVICE_URL', 'http://localhost:4007'),
      images: serviceUrl(env, 'IMAGE_SERVICE_URL', 'http://localhost:4008'),
      excel: serviceUrl(env, 'EXCEL_SERVICE_URL', 'http://localhost:4006'),
    },
  };
};
