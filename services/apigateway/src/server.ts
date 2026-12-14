import dotenv from 'dotenv';
import { createApp } from './app';
import { loadConfig } from './config';

dotenv.config();

const config = loadConfig();
const app = createApp(config);

app.listen(config.port, () => {
  console.log(`API gateway listening on port ${config.port}`);
});
