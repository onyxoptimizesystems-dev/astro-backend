import { aiConfig } from './ai.config';
import { appConfig } from './app.config';
import { databaseConfig } from './database.config';
import { jwtConfig } from './jwt.config';
import { redisConfig } from './redis.config';
import { storageConfig } from './storage.config';
import { vastuConfig } from './vastu.config';

export * from './ai.config';
export * from './app.config';
export * from './database.config';
export * from './jwt.config';
export * from './redis.config';
export * from './storage.config';
export * from './vastu.config';
export * from './env.validation';

export const configLoaders = [
  appConfig,
  databaseConfig,
  redisConfig,
  jwtConfig,
  storageConfig,
  vastuConfig,
  aiConfig,
];
