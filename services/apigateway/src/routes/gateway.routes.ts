import { Express } from 'express';
import { GatewayConfig } from '../config';
import { createProxyController } from '../controllers/proxy.controller';
import { createAuthMiddleware } from '../middleware/auth.middleware';

interface ServiceRoute {
  prefix: string;
  serviceUrl: string;
}

export const getServiceRoutes = (config: GatewayConfig): ServiceRoute[] => [
  { prefix: '/api/v1/auth', serviceUrl: config.services.auth },
  { prefix: '/api/v1/authors', serviceUrl: config.services.authors },
  { prefix: '/api/v1/books', serviceUrl: config.services.books },
  { prefix: '/api/v1/categories', serviceUrl: config.services.legacyCategories },
  { prefix: '/api/v2/categories', serviceUrl: config.services.categories },
  { prefix: '/api/v2/notes', serviceUrl: config.services.notes },
  { prefix: '/api/v2/annotations', serviceUrl: config.services.notes },
  { prefix: '/api/v2/users', serviceUrl: config.services.users },
  { prefix: '/api/v2/subscriptions', serviceUrl: config.services.users },
  { prefix: '/api/v1/stats', serviceUrl: config.services.stats },
  { prefix: '/api/v3/mindmaps', serviceUrl: config.services.mindmaps },
  { prefix: '/api/v2/uploadimg', serviceUrl: config.services.images },
  { prefix: '/api/v1/csv', serviceUrl: config.services.excel },
  { prefix: '/images', serviceUrl: config.services.images },
];

export const registerGatewayRoutes = (
  app: Express,
  config: GatewayConfig,
): void => {
  const authenticate = createAuthMiddleware(config.jwtSecret);

  for (const route of getServiceRoutes(config)) {
    app.use(route.prefix, authenticate, createProxyController(route.serviceUrl));
  }
};
