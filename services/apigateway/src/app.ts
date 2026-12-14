import cors from 'cors';
import express, { Express } from 'express';
import { GatewayConfig } from './config';
import { registerGatewayRoutes } from './routes/gateway.routes';

export const createApp = (config: GatewayConfig): Express => {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({ origin: config.clientOrigin }));
  app.get('/health', (_request, response) => {
    response.status(200).json({ status: 'ok' });
  });

  registerGatewayRoutes(app, config);

  app.use((_request, response) => {
    response.status(404).json({ message: 'Route not found' });
  });

  return app;
};
