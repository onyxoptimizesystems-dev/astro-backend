import * as Joi from 'joi';

/**
 * Validates process.env at boot. The app refuses to start on a missing or
 * malformed variable instead of failing later at runtime.
 */
export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'staging', 'production')
    .default('development'),
  APP_NAME: Joi.string().default('astro-backend'),
  PORT: Joi.number().port().default(4000),
  API_PREFIX: Joi.string().default('api'),
  API_VERSION: Joi.string().default('1'),
  CORS_ORIGINS: Joi.string().allow('').default(''),
  LOG_LEVEL: Joi.string().valid('fatal', 'error', 'warn', 'info', 'debug', 'trace').default('info'),
  SWAGGER_ENABLED: Joi.boolean().default(true),

  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().port().default(5432),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().allow('').required(),
  DB_NAME: Joi.string().required(),
  DB_SSL: Joi.boolean().default(false),
  DB_SYNCHRONIZE: Joi.boolean().default(false),
  DB_LOGGING: Joi.boolean().default(false),

  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().port().default(6379),
  REDIS_PASSWORD: Joi.string().allow('').default(''),

  JWT_ACCESS_SECRET: Joi.string().min(32).required(),
  JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
  JWT_ISSUER: Joi.string().default('astro-backend'),

  S3_REGION: Joi.string().default('ap-south-1'),
  S3_BUCKET: Joi.string().required(),
  S3_ENDPOINT: Joi.string().uri().allow('').default(''),
  S3_ACCESS_KEY_ID: Joi.string().allow('').default(''),
  S3_SECRET_ACCESS_KEY: Joi.string().allow('').default(''),
  S3_FORCE_PATH_STYLE: Joi.boolean().default(false),
  S3_SIGNED_URL_TTL_SECONDS: Joi.number().integer().min(60).max(604800).default(900),

  THROTTLE_TTL_MS: Joi.number().integer().default(60000),
  THROTTLE_LIMIT: Joi.number().integer().default(120),

  VASTU_ENGINE_URL: Joi.string().uri().allow('').default(''),
  VASTU_MAX_UPLOAD_MB: Joi.number().integer().min(1).max(200).default(25),
  VASTU_ENGINE_API_KEY: Joi.when('VASTU_ENGINE_URL', {
    is: Joi.string().min(1),
    then: Joi.string().min(32).required(),
    otherwise: Joi.string().allow('').default(''),
  }),
  VASTU_ENGINE_TIMEOUT_MS: Joi.number().integer().min(5000).max(600000).default(120000),

  ANTHROPIC_API_KEY: Joi.string().allow('').default(''),
  AI_CHAT_MODEL: Joi.string().default('claude-opus-5-5'),
  AI_CHAT_MAX_TOKENS: Joi.number().integer().min(256).max(64000).default(4000),
  AI_CHAT_TIMEOUT_MS: Joi.number().integer().min(5000).max(600000).default(60000),
});
